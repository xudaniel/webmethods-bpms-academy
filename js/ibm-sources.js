// One list of the official IBM pages that the Upgrade planner (upgrade.html), the
// Solve real problems track (scenarios.html) and the BPM Sandbox (sandbox.html) cite. Each page is declared once here and picked by key,
// so a moved or renamed IBM page is fixed in one place. Only www.ibm.com and IBM's own GitHub.
// tests/check_sources.mjs fails when a URL is declared twice, a key is missing, or a data file
// declares its own URL instead of picking from this list.
(function () {
  const INST = "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=";
  const M = "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=";
  const PE = "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=";
  const IS = "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=";
  const MWS = "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=";
  const TE = "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=";
  const BR = "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=";

  const SOURCES = {
    life: ["webMethods support lifecycle (IBM Support)", "https://www.ibm.com/support/pages/node/7180543"],
    bpm121: ["IBM webMethods BPM 12.1 product lifecycle (IBM Support)", "https://www.ibm.com/support/pages/ibm-webmethods-bpm121"],
    paths: ["Supported Upgrade Paths for IBM Products On Premises (Installer 12.1)", INST + "supported-upgrade-paths-products-premises"],
    covered: ["Upgrades Covered in This Guide (Installer 12.1)", INST + "upgrade-upgrades-covered-in-this-guide"],
    general: ["General Upgrade Procedure Requirements (Installer 12.1)", INST + "upgrade-general-procedure-requirements"],
    prep: ["Preparing, Planning, and Testing (Installer 12.1)", INST + "upgrade-preparing-planning-testing"],
    os: ["Support for Upgrade Across Operating Systems (Installer 12.1)", INST + "upgrade-support-across-operating-systems"],
    dbreq: ["Requirements and Cautions: database components (Installer 12.1)", INST + "components-requirements-cautions"],
    dbprep: ["Prepare Database Components for Migration (Installer 12.1)", INST + "components-prepare-database-migration"],
    dcc: ["Migrate Database Components Using Database Component Configurator (Installer 12.1)", INST + "components-migrate-database-using-database-component-configurator"],
    mwsup: ["Upgrade IBM My webMethods Server (Installer 12.1)", INST + "premises-upgrade-my-webmethods-server"],
    mwsinst: ["Install the New IBM My webMethods Server (Installer 12.1)", INST + "server-install-new-my-webmethods"],
    mwsold: ["Prepare the Old IBM My webMethods Server Installation (Installer 12.1)", INST + "server-prepare-old-my-webmethods-installation"],
    mwslim: ["Limitations when Upgrading to My webMethods Server version 12.1 (Installer 12.1)", INST + "mmws-limitations-when-upgrading-my-webmethods-server-version-121"],
    mwscustom: ["Migrating Custom Applications (Installer 12.1)", INST + "server-migrating-custom-applications"],
    mwsmig: ["Perform a Custom Migration: My webMethods Server (Installer 12.1)", INST + "utility-perform-custom-migration"],
    mwsrun: ["Run the Migration Utility: My webMethods Server (Installer 12.1)", INST + "server-run-migration-utility"],
    mwswhat: ["Instances, Configurations, Data, and Assets that Can be Migrated (Installer 12.1)", INST + "mmws-instances-configurations-data-assets-that-can-be-migrated"],
    mwsinit: ["Initialize an IBM My webMethods Server Instance (Installer 12.1)", INST + "upgrade-initialize-my-webmethods-server-instance"],
    mwsclone: ["Switch from Clone Migrated Database to Live Migrated Database (Installer 12.1)", INST + "cmwsu-switch-from-clone-migrated-database-live-migrated-database"],
    mwscluster: ["Cluster Upgrade Guidelines: My webMethods Server (Installer 12.1)", INST + "server-cluster-upgrade-guidelines"],
    rulesmws: ["Complete the Business Rules Upgrade (Installer 12.1)", INST + "server-complete-business-rules-upgrade"],
    rulescli: ["Upgrade webMethods Business Rules Projects (Installer 12.1)", INST + "designer-upgrade-webmethods-business-rules-projects"],
    projects: ["Migrate Business Process and Business Rule Projects (Installer 12.1)", INST + "designer-migrate-business-process-business-rule-projects"],
    taskapps: ["Migrate Task Application Projects (Installer 12.1)", INST + "designer-migrate-task-application-projects"],
    designer: ["Before Migrating IBM webMethods Designer (Installer 12.1)", INST + "designer-before-migrating-webmethods"],
    bpdone: ["Complete the Business Process Upgrade (Installer 12.1)", INST + "designer-complete-business-process-upgrade"],
    finish: ["Configure Products, Update Host Names, Adjust Assets for Release Changes, Re-enable Auto-Startup (Installer 12.1)", INST + "uwi-configure-products-update-host-names-adjust-assets-release-changes-re-enable-auto-startup"],
    optold: ["Prepare the Old Optimize Installation (Installer 12.1)", INST + "optimize-prepare-old-installation"],
    optpw: ["Migrate Password Encryption During Upgrade to Version 12.1: Optimize (Installer 12.1)", INST + "optimize-migrate-password-encryption-during-upgrade-version-121"],
    qos: ["Quality of service settings (Process Engine 12.1)", PE + "service-setting-quality-process"],
    tune: ["Tuning Process Engine performance and quality of service (Process Engine 12.1)", PE + "concepts-tuning-process-engine-performance-quality-service"],
    loglvl: ["About process model logging levels (Monitor 12.1)", M + "logging-about-process-model-levels"],
    statuses: ["About Process Instance Statuses (Monitor 12.1)", M + "instance-about-process-statuses"],
    resub: ["About Resubmitting Process Instances and Process Steps (Monitor 12.1)", M + "monitoring-about-resubmitting-process-instances-process-steps"],
    priv: ["Granting users the ability to perform Monitor actions (Monitor 12.1)", M + "monitor-granting-users-ability-perform-actions"],
    instances: ["Working with the Process Instances page (Monitor 12.1)", M + "monitoring-working-process-instances-page"],
    cluster: ["About the Process Engine and Clustered Operation (Process Engine 12.1)", PE + "items-about-process-engine-clustered-operation"],
    iscluster: ["Operating Process Engine in an Integration Server cluster (Process Engine 12.1)", PE + "items-operating-process-engine-in-integration-server-cluster"],
    extcluster: ["Operating Process Engine in an external cluster (Process Engine 12.1)", PE + "items-operating-process-engine-in-external-cluster"],
    docker: ["Using Integration Server with Docker (Integration Server 12.1)", IS + "guide-using-integration-server-docker"],
    mwsdocker: ["Creating and customizing Docker images for My webMethods Server installations (12.1)", MWS + "umwsd-creating-customizing-docker-images-my-webmethods-server-installations"],
    enable: ["pub.monitor.process.modelControl:changeModelEnabled (Monitor 12.1)", M + "folder-pubmonitorprocessmodelcontrolchangemodelenabled"],
    helm: ["Process Engine example (IBM webMethods Helm charts)", "https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/README.md"],
    // v4.0: the BPM Sandbox (sandbox.html) cites these for the behaviour it imitates
    pstart: ["Tracking Process Start (Process Engine 12.1)", PE + "processing-tracking-process-start"],
    enabling: ["Enabling and Disabling Process Model Versions (Monitor 12.1)", M + "models-enabling-disabling-process-model-versions"],
    toolbar: ["Toolbar Buttons (Process Engine 12.1)", PE + "editor-toolbar-buttons"],
    build: ["About Building and Uploading a Process (Process Engine 12.1)", PE + "processes-about-building-uploading-process"],
    problems: ["About the Problems View (Process Engine 12.1)", PE + "views-about-problems-view"],
    peenable: ["About Enabling Processes (Process Engine 12.1)", PE + "processes-about-enabling"],
    buildpref: ["Configuring Build and Upload Preferences (Process Engine 12.1)", PE + "preferences-configuring-build-upload"],
    versions: ["Working with Process Versions (Process Engine 12.1)", PE + "processes-working-process-versions"],
    ruletask: ["Configuring Rule Tasks (Process Engine 12.1)", PE + "steps-configuring-rule-tasks"],
    gateways: ["About Gateway Types (Process Engine 12.1)", PE + "steps-about-gateway-types"],
    transitions: ["About Transition Types (Process Engine 12.1)", PE + "processing-about-transition-types"],
    stepbeh: ["About Step Transition Behavior (Process Engine 12.1)", PE + "processing-about-step-transition-behavior"],
    expr: ["Process Expression Evaluation Logic (Process Engine 12.1)", PE + "processing-process-expression-evaluation-logic"],
    joins: ["About Joins (Process Engine 12.1)", PE + "processing-about-joins"],
    failure: ["About Step Failure Behavior (Process Engine 12.1)", PE + "processing-about-step-failure-behavior"],
    boundary: ["About Interrupting Behavior for Boundary Intermediate Events (Process Engine 12.1)", PE + "steps-about-interrupting-behavior-boundary-intermediate-events"],
    inboxes: ["About Task Inboxes (Task Engine 12.1)", TE + "webmethods-about-task-inboxes"],
    myinbox: ["About My Inbox (Task Engine 12.1)", TE + "webmethods-about-my-inbox"],
    lifecycle: ["Task Status and Life Cycle (Task Engine 12.1)", TE + "overview-task-status-life-cycle"],
    accept: ["Accepting a Task (Task Engine 12.1)", TE + "webmethods-accepting-task"],
    taskactions: ["About Task Actions (Task Engine 12.1)", TE + "inbox-about-task-actions"],
    delegation: ["Differences in Task Assignment and Delegation (Task Engine 12.1)", TE + "assignment-differences-in-task-delegation"],
    completing: ["Completing a Task (Task Engine 12.1)", TE + "actions-completing-task"],
    taskproc: ["Process Implications When Deleting a Task (Task Engine 12.1)", TE + "task-process-implications-when-deleting"],
    instdetail: ["Process Instance Detailed Information (Monitor 12.1)", M + "instance-process-detailed-information"],
    stepstat: ["About Process Instance Step Statuses (Monitor 12.1)", M + "step-about-process-instance-statuses"],
    ctl: ["Stopping, Suspending, or Resuming a Process Instance (Monitor 12.1)", M + "monitoring-stopping-suspending-resuming-process-instance"],
    stepresub: ["Enabling and Disabling a Step for Resubmission (Monitor 12.1)", M + "models-enabling-disabling-step-resubmission"],
    editpipe: ["Resubmitting Processes from a Step and Optionally Editing Pipeline Information (Monitor 12.1)", M + "arpips-resubmitting-processes-from-step-optionally-editing-pipeline-information"],
    bppage: ["Using the Business Processes Page (Monitor 12.1)", M + "models-using-business-processes-page"],
    logcfg: ["Configuring Logging Settings for a Process Model Version (Monitor 12.1)", M + "logging-configuring-settings-process-model-version"],
    terms: ["Rules Development Terminology (Business Rules 12.1)", BR + "webmethods-rules-development-terminology"],
    condops: ["About Condition Operators (Business Rules 12.1)", BR + "table-about-condition-operators"],
    ineffect: ["Setting an In Effect Date at Rule Level (Business Rules 12.1)", BR + "table-setting-in-effect-date-rule-level"],
    modes: ["About Decision Table Processing Modes (Business Rules 11.1; IBM has no 12.1 page for this topic)", "https://www.ibm.com/docs/en/webmethods-bpm/wbr/11.1.0?topic=tables-about-decision-table-processing-modes"],
    hotdeploy: ["Hot Deploying a Rule Project (Business Rules 12.1)", BR + "server-hot-deploying-rule-project"],
    hotdeployis: ["Hot Deploying Rule Projects to Integration Server (Business Rules 12.1)", BR + "webmethods-hot-deploying-rule-projects-integration-server"]
  };

  // Returns { key: [title, url] } in the order given; throws on an unknown key so a typo fails loudly.
  function pick(keys) {
    const out = {};
    for (const k of keys) {
      if (!SOURCES[k]) throw new Error("ibm-sources.js: unknown source key " + k);
      out[k] = SOURCES[k];
    }
    return out;
  }

  window.IBM_SOURCES = { all: SOURCES, pick: pick };
})();
