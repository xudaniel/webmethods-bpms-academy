#!/usr/bin/env python3
"""Re-check that every fact added in v3.1 still stands on IBM's official public pages.

Official sources only: each entry pairs an IBM URL (www.ibm.com/docs or www.ibm.com/support) with a
sentence copied from that page. The script fetches each page, normalises the text and confirms that
every sentence is still there. Run it before a release:

    python3 tools/verify_official.py            # all checks
    python3 tools/verify_official.py --list     # print the pages it reads
    python3 tools/verify_official.py --sandbox  # only the pages behind the BPM Sandbox

Exit code 0 means every sentence was found. Needs network access to www.ibm.com and curl.
"""
import html
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

I = "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic="

# (url, [sentences copied from the page])
CHECKS = [
    # ---------------- support lifecycle ----------------
    ("https://www.ibm.com/support/pages/node/7180543", [
        "webMethods 10.15 18 th October 2022 31 st October 2027*** 31 st October 2028 31 st October 2030",
        "Customers will continue to receive web-based and telephone assistance on 10.15 until 31st October 2028",
    ]),
    ("https://www.ibm.com/support/pages/ibm-webmethods-bpm121", [
        "General Availability 04-May-2026",
        "Support Cycle-5: 5 years of support with critical fix extension of 1 year and usage and existing fixes for 3 (5+1+3)",
    ]),
    # ---------------- upgrade guide, Installer 12.1 ----------------
    (I + "supported-upgrade-paths-products-premises", [
        "The table lists the product versions that you can directly upgrade to another release.",
        "If a direct upgrade path is not indicated with Yes in the table, IBM does not test or support that path.",
    ]),
    (I + "upgrade-upgrades-covered-in-this-guide", [
        "This guide explains how to upgrade the webMethods products from 9.9 or later to 12.1.",
        "migrate data from one 12.1 installation to another 12.1 installation (for example, for a data center move)",
    ]),
    (I + "upgrade-general-procedure-requirements", [
        "Perform the tasks in this guide in the exact order in which they are presented.",
        "possibly including corruption of your installation and data",
        "Continue to check for and install new fixes regularly during the procedure.",
    ]),
    (I + "upgrade-preparing-planning-testing", [
        "The most critical and time-consuming parts of the upgrade process are preparation, planning, and testing.",
    ]),
    (I + "upgrade-support-across-operating-systems", [
        "do not support migration from one operating system to a different operating system",
    ]),
    (I + "components-requirements-cautions", [
        "The use of a different RDBMS in the new environment is not supported, therefore, cross RDBMS migrations are also not supported.",
        "might increase the size of your database",
    ]),
    (I + "components-prepare-database-migration", [
        "strongly recommends using cloned databases when testing your upgrade",
        "back up the IBM My webMethods Server installation directory at the same time you back up the database",
    ]),
    (I + "components-migrate-database-using-database-component-configurator", [
        "Migrate the Integration Server or Microservices Runtime database components before migrating other database components.",
        "add the --resume option",
    ]),
    (I + "premises-upgrade-my-webmethods-server", [
        "Cluster Upgrade Guidelines",
        "Complete the Business Rules Upgrade",
    ]),
    (I + "server-install-new-my-webmethods", [
        "you must remove the environment variable from the global path",
        "Install the latest migration framework fix.",
        "set the service to Manual",
        "or your database components could become corrupted",
    ]),
    (I + "server-prepare-old-my-webmethods-installation", [
        "Local configuration files for MWS overwrite configuration files, stored in the database.",
        "remove the PermSize and MaxPermSize settings from the custom_wrapper.conf file",
        "use the binary file transfer mode",
    ]),
    (I + "mmws-limitations-when-upgrading-my-webmethods-server-version-121", [
        "without transforming and validating the applications is not supported",
        "Custom assets are not migrated as part of the product upgrade",
    ]),
    (I + "server-migrating-custom-applications", [
        "supports Jakarta EE version 10",
        "Jakarta Server Faces version 4.0",
        "ant ee10transform",
        "Jetty 12 preserves @SessionScoped bean values between requests",
    ]),
    (I + "utility-perform-custom-migration", [
        "You cannot use a new database that contains no data.",
        "migratedComponentsLocation",
    ]),
    (I + "server-run-migration-utility", [
        "The utility does not revert the new product installation.",
    ]),
    (I + "mmws-instances-configurations-data-assets-that-can-be-migrated", [
        "will not migrate instances that used an embedded database",
    ]),
    (I + "upgrade-initialize-my-webmethods-server-instance", [
        "an hour or more",
        "the instance shuts down automatically",
    ]),
    (I + "cmwsu-switch-from-clone-migrated-database-live-migrated-database", [
        "choose to delete the migrated instances",
    ]),
    (I + "server-cluster-upgrade-guidelines", [
        "shut down all cluster nodes",
        "you can initialize them in parallel",
    ]),
    (I + "server-complete-business-rules-upgrade", [
        "the first cluster node to start up migrates all rule projects",
        "all rule projects deployed on IBM My webMethods Server are unavailable",
    ]),
    (I + "designer-upgrade-webmethods-business-rules-projects", [
        "If one or more projects fail to upgrade, the script returns an error code of 1.",
    ]),
    (I + "designer-migrate-business-process-business-rule-projects", [
        "All support for Predictive Analytics Actions is removed from Business Rules",
    ]),
    (I + "designer-migrate-task-application-projects", [
        "Repair CAF Project",
        "Publish the migrated task application projects",
    ]),
    (I + "designer-before-migrating-webmethods", [
        "Eclipse 4.36",
        "IBM Semeru Java 21",
    ]),
    (I + "designer-complete-business-process-upgrade", [
        "change the version number of the process model to the next sequence number before regenerating it",
        "you will be asked if you want to upgrade running processes; respond No",
        "connect the ProcessEngine and ProcessAudit functions to their database components",
        "select the Resubmit to local IS check box",
        "make sure document retrieval is enabled for all webMethods Messaging triggers",
    ]),
    (I + "uwi-configure-products-update-host-names-adjust-assets-release-changes-re-enable-auto-startup", [
        "uninstalling the old product using the IBM webMethods Uninstaller for the old release",
    ]),
    (I + "optimize-prepare-old-installation", [
        "shut down all old Optimize instances",
    ]),
    (I + "optimize-migrate-password-encryption-during-upgrade-version-121", [
        "Advanced Encryption Standard with 256-bit key (AES256)",
        "Do not delete or modify the source installation.",
    ]),

    # ---------------- knowledge topic: fixes and security bulletins ----------------
    (I + "help-about-webmethods-update-manager", [
        "IBM webMethods Update Manager 12.0 is a standalone tool that you use to manage fixes and support patches for IBM webMethods Products release version 12.1.",
    ]),
    ("https://www.ibm.com/docs/en/sum/12.0.0?topic=manager-requirements", [
        "Install Update Manager on the same machine that hosts the IBM product installations",
        "release version 10.5 or higher",
    ]),
    ("https://www.ibm.com/docs/en/sum/12.0.0?topic=updates-connecting-passport-advantage-online", [
        "Update Manager connects to Passport Advantage Online",
        "valid Passport Advantage Online user credentials",
    ]),
    ("https://www.ibm.com/support/pages/how-download-webmethods-software", [
        "Enter your IBMid (email address) as the username and the entitlement key as the password",
        "Container Software & Entitlement Keys",
        "sdc.webmethods.io",
        "IBM Fix Central",
    ]),
    ("https://www.ibm.com/docs/en/sum/12.0.0?topic=updates-installing-fixes-from-image", [
        "Passport Advantage Online provides only the latest versions of fixes",
        "An image always contains the versions of the fixes that you downloaded into it.",
        "free disk space at least twice the size of the installation image",
    ]),
    ("https://www.ibm.com/docs/en/sum/12.0.0?topic=inventory-creating", [
        "create an inventory of products in a model installation directory",
    ]),
    ("https://www.ibm.com/docs/en/sum/12.0.0?topic=updates-before-installing-fixes", [
        "Verify fixes in a development or test environment of IBM products before promoting the fixes to production environments.",
        "IBM recommends creating a fix image from a verified development or test environment",
    ]),
    ("https://www.ibm.com/docs/en/sum/12.0.0?topic=updates-installing-fixes-from-passport-advantage-online", [
        "any other fixes that the selected fixes depend on or require",
        "Update Manager will ask for the product connection details to shut down the product",
        "After the end of maintenance date you can only see the latest fixes if you have extended maintenance available for your products.",
    ]),
    ("https://www.ibm.com/docs/en/sum/12.0.0?topic=updates-deleting-fix-backups", [
        "Every installed fix creates a backup, which allows you to uninstall that fix and revert to the previous fix version.",
        "you cannot uninstall the latest fix",
    ]),
    ("https://www.ibm.com/docs/en/sum/12.0.0?topic=manager-installing-fixes-webmethods-software-ag-products", [
        "You cannot install fixes in an existing installation that has both IBM webMethods and Software AG products.",
    ]),
    ("https://www.ibm.com/support/pages/node/7296466", [
        "intended to be only products and versions that are supported by IBM and have not passed their end-of-support or warranty date",
        "Fixes can be downloaded and installed via IBM webMethods Update Manager",
    ]),
    ("https://www.ibm.com/support/pages/node/7167775", [
        "Support Cycle-5",
    ]),

    # ---------------- knowledge topic: users, roles and sign-on ----------------
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=configuration-managing-directory-services", [
        "Use the system directory service if you need to maintain only a moderate number of users and groups.",
        "the user account is WEBM_CLUSTERUSER and the password is manage",
        "Change the password for this user on one node of the cluster and then restart all nodes",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=services-configuring-external-ldap-adsi-adam-directory-service", [
        "ADSI - Active Directory Service Interfaces",
        "ADAM - Active Directory Application Mode",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=services-configuring-external-database-directory-service", [
        "you must first connect to the database as an external data source",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=webmethods-about-roles-in-my-server", [
        "you can also make the membership of a role dynamic",
        "but you must add all other users to it",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=security-configuring-my-webmethods-server-single-sign", [
        "supports single sign-on through the Security Assertion Markup Language (SAML)",
        "a user must be known on both the source server and the target entity",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=cmwsss-configuring-single-sign-using-third-party-identity-provider", [
        "as a SAML consumer and a third-party identity provider (IDP) as the SAML authority",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=security-configuring-kerberos-authentication", [
        "uses the default forms authentication scheme",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=configuration-my-webmethods-server-multi-factor-authentication", [
        "two-factor authentication with a time-based one-time password (TOTP)",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=security-using-password-complexity-policies", [
        "You cannot use this function for external directory services.",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=permissions-managing-access-privileges-functional-privileges", [
        "Granting functional privileges requires granting access privileges.",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=monitor-granting-users-ability-perform-actions", [
        "You must be a member of the IBM My webMethods Server Administrator role to grant privileges.",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=monitor-configuring-access-pages-actions-data", [
        "This type of user privilege is called content-based access or data-level security. You assign these privileges to a role.",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=management-adding-my-webmethods-users-monitor-acls", [
        "MonitorAdministrators",
        "MonitorUsers",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=tasks-configuring-task-permissions", [
        "three different aspects of task interaction",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=environment-configuring-wmtaskclient-package", [
        "By default, this is the Internal ACL.",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=server-enabling-fips-140-3-mode", [
        "set the WM_ENABLE_FIPS environment variable to true and restart Integration Server",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-fips-140-3-compliance-in-integration-server", [
        "the minimum required password length is 10 characters",
        "Integration Server itself is not considered to be FIPS 140 certified",
    ]),

    # ---------------- knowledge topic: containers ----------------
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=umwsd-creating-customizing-docker-images-my-webmethods-server-installations", [
        "The mws-docker.sh script is available in the",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=docker-considerations-when-working-my-webmethods-server-containers", [
        "You can only containerize single-instance installations.",
        "Container clustering is handled using Docker-native approaches and additional container orchestration technologies such as Kubernetes.",
        "create images and containers from fully configured IBM My webMethods Server installations",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=docker-running-my-webmethods-server-in-containers", [
        "database connectivity, database integrity, and volume consistency checks",
        "If any of the validation checks fails, the container exits.",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=ccdimwsi-considerations-when-building-docker-image-my-webmethods-server-instance", [
        "containers that use that image execute database scripts during start up",
        "attempt to migrate the database at start up",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=amwsev-environment-variables-that-my-webmethods-server-containers-support", [
        "SKIP_DCC",
        "skip the database migration step",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=rcmwsc-managing-assets-data-in-my-webmethods-server-containers", [
        "events from the Task Engine lightweight event queue",
        "You cannot reuse this volume between different containers.",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=docker-monitoring-my-webmethods-server-containers", [
        "ProcessEngineConnectivityHealthIndicator",
        "/health",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=environment-running-task-engine-docker", [
        "You can containerize Task Engine instances, installed on IBM My webMethods Server and run them with Docker.",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=cwp-configuring-task-client-in-integration-server-microservices-runtime-containers", [
        "you can modify the WmTaskClient package configuration on container startup using the application.properties file",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processes-metadata-deployment-in-docker-environment", [
        "the metadata needed will not be present in the process audit schema in that environment",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processes-metadata-deployment-process-activation", [
        "Advanced > Upload Model",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=docker-clustering-my-webmethods-server-containers", [
        "you cannot create a hybrid cluster",
        "you should define the IBM My webMethods Server using StatefulSet and Ingress objects",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-using-integration-server-docker", [
        "Integration Server images use Red Hat® Universal Base Image 9 Minimal (ubi9-minimal) as the base image.",
        "ibm-webmethods-integration-integrationserver:12.1",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-microservices-runtime-vs-integration-server", [
        "License keys do not apply to IBM webMethods products version 12.1.",
        "License keys may be introduced in a subsequent fix or release.",
    ]),

    # ---------------- knowledge topic: high availability and backup ----------------
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=clustering-how-my-webmethods-server-cluster-works", [
        "is an active/active environment in which multiple server instances run at the same time, sharing the IBM My webMethods Server database",
        "exchange JMS events for cache synchronization between the nodes",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=works-front-end-url", [
        "A cluster can have only one Front End URL.",
        "The load balancer must be set up to use sticky sessions.",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=works-high-availability-in-my-webmethods-server-cluster", [
        "cluster does not provide high availability",
        "must have a failover capability",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=clustering-considerations-when-building-my-webmethods-server-cluster", [
        "nodes go in maintenance mode if you do not specify a Universal Messaging URL, or the Universal Messaging server is unavailable",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=works-cluster-roles", [
        "notification request messages continue to accumulate in the queue",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=works-component-deployment-in-my-webmethods-server-cluster", [
        "a component deployed to a node is not automatically deployed to other nodes in the cluster",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-configuring-process-settings", [
        "You must manually apply the configuration settings to each individual Process Engine node in your environment.",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=concepts-special-considerations-in-clustered-operation", [
        "Storage Cleaner is enabled on at least one node in the cluster, and preferably on multiple nodes",
        "out-of-memory errors may result",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=items-about-process-engine-jms-connection-aliases", [
        "the Connection Client ID (JMS) must be identical for all nodes",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/12.1.0?topic=concepts-universal-messaging-cluster-overview", [
        "51% of realms",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=requirements-my-webmethods-server-database-components", [
        "write task status, task distribution, and business data",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=database-overview-archiving-deleting-data-in-archive", [
        "remove audit data from the IS Core Audit Log and the Process Audit Log databases regularly",
        "you can still query the Archive database using SQL",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/12.1.0?topic=guide-backup-recovery", [
        "while the realm is running could result in backed up data being inconsistent/corrupt",
        "All the nodes in the cluster need to be backed up in the same time frame.",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=scenarios-same-installation-directory-hosts-ports-live-database", [
        "Risky; rollback is complicated.",
    ]),

    # ---------------- scenario track: stuck / resubmit (Monitor 12.1) ----------------
    ("https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=monitoring-about-resubmitting-process-instances-process-steps", [
        "executed processes can be resubmitted.",  # page markup splits "webMethods -executed"
        "Resubmit Closest",
        "Resubmit Earliest",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=instance-about-process-statuses", [
        "Failed (Escalated)",
        "Suspended",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=monitoring-working-process-instances-page", [
        "Navigate > Applications > Monitoring > Business > Process Instances",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=logging-about-process-model-levels", [
        "1 - None",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=folder-pubmonitorprocessmodelcontrolchangemodelenabled", [
        "changeModelEnabled",
    ]),

    # ---------------- scenario track: Process Engine performance / cluster ----------------
    ("https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=service-setting-quality-process", [
        "Optimize Locally",
        "Volatile Transition Documents",
        "Volatile Tracking",
        "quality of service settings for a process",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=concepts-tuning-process-engine-performance-quality-service", [
        "quality of service",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=items-about-process-engine-clustered-operation", [
        "Process Engine database",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=items-operating-process-engine-in-integration-server-cluster", [
        "Integration Server cluster",
    ]),
    ("https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=items-operating-process-engine-in-external-cluster", [
        "External Cluster",
    ]),
]

# ---------------- BPM Sandbox (v4.0): the documented behaviour that sandbox.html imitates ----------------
# Each sentence is a rule the simulator follows (js/sandbox/engine.js). If IBM changes one, the weekly
# check fails and the sandbox must be looked at again.
_MON = "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic="
_PE = "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic="
_TE = "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic="
_BR = "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic="
SANDBOX_CHECKS = [
    # versions and "enabled for execution"
    (_PE + "processes-about-enabling", [
        "Processes that you build and upload for execution are not automatically enabled.",
    ]),
    (_MON + "models-enabling-disabling-process-model-versions", [
        "Only one version of a process model can be enabled at any time.",
        "If no versions of a process model are enabled, the Process Engine will not start any process instances of the process model.",
        "When a model version is disabled, Process Engine will not use the model version for new process instances.",
    ]),
    (_PE + "processes-working-process-versions", [
        "Upon initial creation, the process version is 1.",
    ]),
    # gateways, transitions, joins, failure
    (_PE + "steps-about-gateway-types", [
        "Diverging behavior: Only one of the available output transition paths can be taken.",
        "The default transition path (optional) is taken if none of the conditions on the other transition paths are true.",
        "If no transition path is true and a default path is not available, a run-time exception occurs.",
        "Converging behavior: All input transition paths are merged in an AND join (waits for all inbound paths).",
    ]),
    (_PE + "processing-process-expression-evaluation-logic", [
        'If an expression has a field reference and that field does not exist in the pipeline, the expression is evaluated as "false".',
    ]),
    (_PE + "processing-about-joins", [
        "The step processes the incoming data only when all incoming transitions are satisfied (that is, provide data).",
        "The step processes the incoming data when any incoming transition is satisfied (that is, provides data).",
    ]),
    (_PE + "processing-about-step-failure-behavior", [
        "even though a step in one track fails, the remaining tracks continue executing to a logical conclusion",
    ]),
    (_PE + "steps-about-boundary-intermediate-events", [
        "You cannot configure interrupting boundary event behavior for call activities, rule tasks, or user tasks.",
    ]),
    (_PE + "steps-about-task-types", [
        "Tasks are one type of activity.",
    ]),
    # logging levels and quality of service
    (_MON + "logging-about-process-model-levels", [
        "5 - Process and all events, activities, and looped activities",
        "4 - Process and start events",
        "3 - Process only",
        "2 - Errors only",
    ]),
    (_MON + "logging-configuring-settings-process-model-version", [
        "A Minimum Logging Level setting is specified in Designer for each process model version.",
    ]),
    (_PE + "service-setting-quality-process", [
        "At generation time, the Minimum Logging Level is set in IBM webMethods Monitor based on this value.",
        "Select Volatile Tracking to specify that the Process Engine stores process status in memory.",
    ]),
    # Monitor: statuses and actions
    (_MON + "instance-about-process-statuses", [
        "Execution of the process instance was suspended, but has now been resumed.",
        "The process has started, but not all steps have completed.",
    ]),
    (_MON + "step-about-process-instance-statuses", [
        "A join definition for the step has not been satisfied.",
        "Step is waiting for an event to occur (for example, the step might be waiting for a document to arrive).",
    ]),
    (_MON + "monitoring-stopping-suspending-resuming-process-instance", [
        "You can stop any process instance except those with the status, Completed, Failed, Failed (Escalated), or Stopped.",
        "You can pause any process instance except those with the status, Completed, Failed, Failed (Escalated), or Suspended.",
        "Resume a currently suspended process instance (that is, any process with the status, Suspended).",
    ]),
    (_MON + "monitoring-about-resubmitting-process-instances-process-steps", [
        "A failed step is automatically enabled for resubmission, and the pipeline at the point of failure is automatically logged by the Process Engine and made available to Monitor.",
    ]),
    (_MON + "models-enabling-disabling-step-resubmission", [
        "provided you have first enabled the step for resubmission before the process instance began executing",
        "you must set the process model logging level to a level that will log the input pipelines for those steps",
    ]),
    # Task Engine
    (_TE + "webmethods-about-my-inbox", [
        "displays all of the tasks that have been assigned to you, either directly to your user account, or indirectly, through a role or group that you are a member of",
    ]),
    (_TE + "overview-task-status-life-cycle", [
        "Only Active tasks appear in the user inboxes.",
        "The task has expired as a result of a manual action by a user or as a result of a task event evaluation.",
    ]),
    (_TE + "webmethods-accepting-task", [
        "By default, a task can be accepted by only one user at a time",
    ]),
    (_TE + "assignment-differences-in-task-delegation", [
        "tasks can be delegated only to individual users",
    ]),
    (_TE + "actions-completing-task", [
        "If the task is part of an automated process, the process receives the task completion information and continues on to the next step.",
    ]),
    (_TE + "task-process-implications-when-deleting", [
        "When a task is Completed, Cancelled, or Expired, the task business data is delivered to the process and the process will continue its execution.",
        "Therefore, it is possible to implement transition logic based on a status value of Completed, Cancelled, or Expired.",
    ]),
    # Business Rules
    ("https://www.ibm.com/docs/en/webmethods-bpm/wbr/11.1.0?topic=tables-about-decision-table-processing-modes", [
        "The order of rules in a decision table does not imply order of execution.",
        "The rules are evaluated and executed from top to bottom.",
    ]),
    (_BR + "table-setting-in-effect-date-rule-level", [
        "As a default, the rules of a decision table are always in effect.",
    ]),
    (_BR + "server-hot-deploying-rule-project", [
        "You cannot hot deploy a decision entity that contains unsaved changes or errors.",
    ]),
    (_BR + "webmethods-hot-deploying-rule-projects-integration-server", [
        "Rules Engine exists on Integration Server as part of the WmBusinessRules package.",
    ]),
]
# One entry per page: a sandbox sentence about a page that is already listed joins that page's list.
_by_url = {u: lst for u, lst in CHECKS}
for _u, _lst in SANDBOX_CHECKS:
    if _u in _by_url:
        _by_url[_u].extend(x for x in _lst if x not in _by_url[_u])
    else:
        CHECKS.append((_u, list(_lst)))
        _by_url[_u] = CHECKS[-1][1]


def norm(s):
    s = html.unescape(s).replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"').replace(" ", " ")
    s = re.sub(r"\s+", " ", s)
    s = re.sub(r" ([.,;:)])", r"\1", s)  # tags leave a space before punctuation
    return s.strip().lower()


def page_text(url):
    raw = subprocess.run(["curl", "-sS", "-L", "--max-time", "60", url], capture_output=True, text=True).stdout
    raw = re.sub(r"(?is)<(script|style).*?</\1>", " ", raw)
    return norm(re.sub(r"(?s)<[^>]+>", " ", raw))


def main():
    extra = [a for a in sys.argv[1:] if a.startswith("--")]
    checks = CHECKS
    if "--sandbox" in extra:  # only the pages behind sandbox.html
        urls = {u for u, _ in SANDBOX_CHECKS}
        checks = [(u, lst) for u, lst in CHECKS if u in urls]
    if "--list" in extra:
        for url, _ in checks:
            print(url)
        return 0
    missing = 0
    total = 0
    # Read the pages a few at a time: one after another, 120 pages take about ten minutes.
    with ThreadPoolExecutor(max_workers=6) as pool:
        texts = list(pool.map(page_text, [u for u, _ in checks]))
    for (url, sentences), text in zip(checks, texts):
        if len(text) < 200:
            text = page_text(url)  # one more try, alone
        if len(text) < 200:
            print(f"UNREACHABLE  {url}")
            missing += len(sentences)
            total += len(sentences)
            continue
        for s in sentences:
            total += 1
            if norm(s) not in text:
                missing += 1
                print(f"NOT FOUND    {s!r}\n             on {url}")
    print(f"{total - missing}/{total} sentences found on {len(checks)} official IBM pages")
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
