// One list of the official IBM pages that the Upgrade planner (upgrade.html) and the
// Solve real problems track (scenarios.html) cite. Each page is declared once here and picked by key,
// so a moved or renamed IBM page is fixed in one place. Only www.ibm.com and IBM's own GitHub.
// tests/check_sources.mjs fails when a URL is declared twice, a key is missing, or a data file
// declares its own URL instead of picking from this list.
(function () {
  const INST = "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=";
  const M = "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=";
  const PE = "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=";
  const IS = "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=";
  const MWS = "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=";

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
    helm: ["Process Engine example (IBM webMethods Helm charts)", "https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/README.md"]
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
