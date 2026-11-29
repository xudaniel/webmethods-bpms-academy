# Run it for real

**English** | [中文](README.zh-CN.md)

The loan simulator, the 30-minute lab and BPMS Quest all run in the browser. This folder is the next step: a **minimal IBM webMethods BPM 12.1 stack** with a real Process Engine (package `WmPRT`) on Microservices Runtime, Universal Messaging, and PostgreSQL.

The course page is [run.html](../../run.html) (on the site: `run.html`).

> **Independent learning resource by Daniel Yuanpeng Xu.** Not an official IBM site and not endorsed by IBM or Software AG. Only public sources are used. Where a fact could not be checked, this page says so. Nothing here was started against a live entitled registry: this repository has no IBM entitlement.

## Verification status

**Last checked: 29 Nov 2026**, without an IBM entitlement. Every claim in this folder is in one of three states:

| Mark | Meaning |
| --- | --- |
| ✅ Ran it | Run on a Mac (Docker 29 on colima) and the result recorded below |
| 📄 Matches the source | The cited public page was read on that date and says what this folder says |
| ❓ Not verified | Needs an entitled registry, a license or a running server. Listed under [What was not verified](#what-was-not-verified) |

✅ **Ran it**

- PostgreSQL `postgres:16` with `db/init.sql`: ready in about 3 seconds, databases `wmpe`, `wmpa` and `wmarchive` exist, encoding UTF8 (the [12.1 character-set page](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=rdbmss-character-set-sort-order) says UTF-8 is PostgreSQL's default). That Mac had no Compose plugin, so the `db` service was run as the equivalent `docker run` with the same image, variables, mount and port.
- Pulling the Universal Messaging 12.1 image with no `docker login`: denied, `Authorization required`, as the 12.1 Docker guide says.
- `scripts/up.sh` when that pull is denied: starts PostgreSQL first, then stops and says what to do next (run with a stand-in `docker` command).
- `scripts/dcc.sh` with no `DCC_BIN`: prints the three commands and exits 2.
- `scripts/render-config.sh`: writes `config/application.properties` with no placeholder left.
- Every script passes `sh -n`. `docker-compose.yml` and `helm/values-sketch.yaml` parse as YAML. In the sketch, the folded topic script expands to two separate `runUMTool.sh` commands.

📄 **Matches the source** (read on 29 Nov 2026): image names, ports, the entitlement login and 4 GB of memory (IS 12.1 Docker guide, UM 12.1 container page); `SAG_IS_LICENSE_FILE`, `SAG_IS_CONFIG_PROPERTIES` and `SAG_IS_ADMIN_PASSWORD` (12.1 environment variables); component names and the Archive rule (Installer 12.1); `-d pgsql`, `-v latest` and `-pc` (DCC command, 11.1); `WmPRT` is installed, not deployed (Deployer 12.1); the Shared Durable factory `local_um` and the topic ACLs ([Process Engine 12.1](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-configuring-process-universal-messaging)); `peproperty.watt.prt.externalcluster`, `optimizeBrokerURL` and `uploadMetadata` ([Process Engine 12.1 template table](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=cmpe-configuring-process-engine-properties-using-msr-configuration-variables-template)); product codes, the DCC command, the topics and the CSQ rule (helm example).

## What you are standing up

| Piece | Role here | Where the fact comes from |
| --- | --- | --- |
| Microservices Runtime image **you build**, product codes `MSC,wmprt,PIEContainerExternalRDBMS,Monitor` | Hosts the Process Engine (`WmPRT`) and Monitor (`WmMonitor`), with external database drivers | [Process Engine example](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/README.md) |
| Universal Messaging 12.1 | JMS provider the Process Engine connects to | [UM 12.1 container page](https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/12.1.0?topic=containers-running-in-fips-140-3-mode) names `cp.icr.io/cp/webmethods/universalmessaging/universalmessaging-server:12.1` and ports 9000 and 9200 |
| PostgreSQL | Process Engine database, Process Audit database, Archive database | [Installer 12.1, Process Engine database components](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=requirements-process-engine-database-components). PostgreSQL is a supported RDBMS and uses UTF-8 by default ([character sets, 12.1](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=rdbmss-character-set-sort-order)) |
| Database Component Configurator | Creates those components before MSR starts | The [process-engine example](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/README.md) says to fill the database with DCC before starting MSR |

My webMethods Server, the Task Engine and Business Rules are **not** in this stack. The same example calls My webMethods Server optional, and only then requires a Central Users database. The human task in the course lab needs a Task Engine. That is mapped at the end. Do not treat a green `docker compose` as a full BPMS.

## Two registries, do not mix them up

IBM's public pages name two different places to pull images. This track does not claim they serve the same tags.

1. **12.1 certified images, IBM entitled registry.** The [Integration Server 12.1 Docker guide](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-using-integration-server-docker) says to log in and pull:

   ```bash
   docker login cp.icr.io -u cp -p <entitlement key>
   docker pull cp.icr.io/cp/webmethods/integration/ibm-webmethods-integration-microservicesruntime:12.1
   ```

   The same guide says the `12.1` tag tracks the latest fix, and a specific fix is `12.1.0.X` (its example is `12.1.0.1` for IS_12.1_Core_Fix1). It also says the Docker host needs at least 4 GB of memory, and that a pull without entitlement is denied.

   Universal Messaging 12.1 uses the same registry. The image name in the [12.1 FIPS container page](https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/12.1.0?topic=containers-running-in-fips-140-3-mode) is `cp.icr.io/cp/webmethods/universalmessaging/universalmessaging-server:12.1`. An [11.1 download page](https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/11.1.0?topic=uumc-downloading-universal-messaging-container-images-from-entitled-registry) writes the login host as `cp.icr.io/cp` and shows an 11.1 tag. This track follows the 12.1 Integration Server login line (`cp.icr.io`) and the 12.1 UM image name.

   Get the entitlement key from [myibm.ibm.com](https://myibm.ibm.com/dashboard/) → Container Software & Entitlement Keys → View library → Add new key. That path is the one in the 12.1 Docker guide.

2. **IBM webMethods Containers Registry, as the helm chart describes it.** The [Microservices Runtime chart README](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/helm/README.md) says images come from [containers.webmethods.io](https://containers.webmethods.io), docker server `sagcr.azurecr.io`, default image `sagcr.azurecr.io/webmethods-microservicesruntime` tag `10.15`. Its pull-secret example is:

   ```bash
   kubectl create secret docker-registry regcred \
     --docker-server=sagcr.azurecr.io \
     --docker-username=<your-name> --docker-password=<your-pwd> --docker-email=<your-email>
   ```

   That chart's default tag is **10.15**, not 12.1. Its [process-engine example](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/README.md) tells you to **build** an image that already contains Microservices Runtime, external database drivers, Process Engine (`WmPRT`) and Monitor. The product codes it names are `MSC,wmprt,PIEContainerExternalRDBMS,Monitor`. The chart README's minimum for "MSR plus external database drivers", without the Process Engine, is `MSC,PIEContainerExternalRDBMS`.

The certified 12.1 Microservices Runtime image is **not** that Process Engine image. The 12.1 Docker guide says Microservices Runtime images do not include external database driver libraries, and [Deployer 12.1](https://www.ibm.com/docs/en/webmethods-integration/webmethods-deployer/12.1.0?topic=runtimes-about-runtime-based-deployment) says `WmPRT` is a system package installed by the installer, not something you deploy onto a server later. Pulling `ibm-webmethods-integration-microservicesruntime:12.1` and expecting a Process Engine is not what those pages say.

How to build the image: the chart points at its utilities `image-creator-using-azure-devops` and `image-builder-dcc`. This folder does not re-implement those pipelines. Build the image the way that README describes, tag it yourself, and set `WM_MSR_IMAGE`.

## Prerequisites

- An IBM entitlement that can pull Universal Messaging 12.1, and a way to build the MSR image with the product codes above (the same entitlement the chart's registry login expects).
- A Microservices Runtime license file. The [chart README](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/helm/README.md) says MSR requires one, supplied as a config map, unless `microservicesruntime.licenseKeyProvided=false` because the image is a trial or already has a license baked in. On Docker, the [12.1 guide](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-using-integration-server-docker) mounts the file and sets `SAG_IS_LICENSE_FILE`. The [environment-variables page](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-environment-variables) says that variable replaces `licenseKey.xml`.
- Docker with Compose. The 12.1 guide asks for at least 4 GB of memory for the Docker host.
- Database Component Configurator (`dbConfigurator.sh`) from an IBM webMethods install, or a DCC image you built. The public MSR image was not verified to contain it. The chart's sample command uses an image it calls `wm-dcc:10.15`.
- No production data. User `wm` and password `manage` are the ones in the published example. They are for this laptop stack only.

## Files

| File | What it is |
| --- | --- |
| `docker-compose.yml` | PostgreSQL, Universal Messaging, and (profile `engine`) Microservices Runtime |
| `db/init.sql` | Creates databases `wmpa` and `wmarchive`. `wmpe` is `POSTGRES_DB` |
| `config/application.properties.template` | Configuration variables template. `scripts/render-config.sh` fills the password |
| `scripts/dcc.sh` | Runs Database Component Configurator, or prints the commands and exits 2 |
| `scripts/create-um-topics.sh` | `CreateJMSTopic` for `PEBroadcastTopic` and `PERestartTopic` |
| `scripts/up.sh` / `scripts/down.sh` | Start in the right order, and tear down |
| `helm/values-sketch.yaml` | The process-engine values, filled for these database names. A sketch, not a chart |
| `.env.example` | Image names and the local password |

CI runs `python3 tests/run_for_real_verify.py` on every pull request. It needs no IBM entitlement: it checks that product codes, image names, databases, topics and the "not verified" lists stay aligned across these files, runs `bash -n` on the scripts, and runs `docker compose --profile engine config` when Docker is installed.

`postgres:16` is a choice of this example. IBM does not publish that image and does not state that tag.

## Steps

### 1. Log in to the entitled registry

```bash
docker login cp.icr.io -u cp -p <entitlement key>
```

That is the command in the Integration Server 12.1 Docker guide. The key is a secret. Do not put it in the shell history of a shared machine if you can avoid it, and do not commit it.

### 2. Build the Process Engine image

Use product codes `MSC,wmprt,PIEContainerExternalRDBMS,Monitor`, as the process-engine example states, and the image-builder utility that chart README links. Tag the result and note the name. This repository does not ship a Dockerfile for that build: the installer steps live in IBM's utility, and copying them here without running them would be a guess.

### 3. Configure this folder

```bash
cd examples/run-for-real
cp .env.example .env
```

Edit `.env`:

- `WM_MSR_IMAGE` — the tag from step 2
- `WM_LICENSE_FILE` — your license file (or copy it to `license/licenseKey.xml`)
- `DCC_BIN` — full path to `dbConfigurator.sh`, if it is on this machine

Leave `WM_UM_IMAGE` at the 12.1 name unless you are deliberately on the chart's 10.15 registry.

### 4. Start the database and Universal Messaging, then create components

```bash
chmod +x scripts/*.sh
./scripts/up.sh
```

`up.sh` does the next actions in order. You can also run them yourself:

```bash
docker compose up -d db um
./scripts/dcc.sh
./scripts/create-um-topics.sh
./scripts/render-config.sh
docker compose --profile engine up -d
```

What those steps are doing:

1. **Storage.** `db/init.sql` creates `wmpa` and `wmarchive` next to `wmpe`. The installer guide says to create database storage before components, and to put Archive in a different database from Process Audit, on the same server and the same kind of RDBMS.
2. **Components.** `scripts/dcc.sh` runs, per database:

   ```text
   dbConfigurator.sh -a create -d pgsql -c <components> -v latest \
     -l "jdbc:wm:postgresql://localhost:5432;databaseName=<db>" -u wm -p <password>
   ```

   - `wmpe`: `ISCoreAudit,ISInternal,DistributedLocking,CrossReference,DocumentHistory,ProcessEngine`
   - `wmpa`: `ProcessAudit`
   - `wmarchive`: `Archive`

   `-a`, `-d pgsql`, `-c`, `-v latest`, `-l`, `-u`, `-p` are parameters on the [11.1 command page](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/11.1.0?topic=configurator-database-component-command). `ProcessEngine`, `ProcessAudit` and `Archive` are the component names on the [12.1 database page](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=requirements-process-engine-database-components). The IS component names are from the [10.15 preparing chapter](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/10.15.0?topic=premises-preparing-database-component-creation) ("Using the External RDBMS"): ISCoreAudit, ISInternal and DistributedLocking for an external RDBMS, plus CrossReference and DocumentHistory when you publish and subscribe. The template binds those functions to the `pe` pool, so the components are created in `wmpe`.

   The helm example's command is **not** the one this script runs. Quoted from that README:

   ```bash
   /opt/softwareag/common/db/bin/dbConfigurator.sh -a CREATE \
     -l "jdbc:wm:postgresql://wm-msr-db:5432;databaseName=wmdb" \
     --dbms postgresql -u wm -p "manage" -pr IS,PRE
   ```

   That command does not mention Archive, and `--dbms postgresql` is not in the 11.1 list (`db2luw`, `mysql`, `oracle`, `sqlserver`, `pgsql`, `tibero`). This track did not verify that 12.1 accepts `pgsql` together with a `jdbc:wm:postgresql://` URL. If a component name is rejected, the same command page documents `-pc` (`--printComponents`). Use the names it prints.

   One database user for all three databases is a shortcut for this laptop. The installer guide says products are designed to use the database users you create for each component.

3. **Topics.** The [process-engine values](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/values.yaml) are meant to create two JMS topics:

   ```text
   runUMTool.sh CreateJMSTopic -rname=$UM_URL -channelname=PEBroadcastTopic -synceachwrite=true
   runUMTool.sh CreateJMSTopic -rname=$UM_URL -channelname=PERestartTopic   -synceachwrite=true
   ```

   In the published file both commands sit in one YAML folded block (`>-`), which joins lines with spaces. They reach `bash -c` as one line, so only one `runUMTool.sh` call runs and `PERestartTopic` is not created ([IBM/webmethods-helm-charts#115](https://github.com/IBM/webmethods-helm-charts/issues/115), open on 29 Nov 2026). `scripts/create-um-topics.sh` runs the two commands separately, and `helm/values-sketch.yaml` ends the first command with `;`.

   `scripts/create-um-topics.sh` runs those inside the UM container. The image in the chart is `sagcr.azurecr.io/universalmessaging-tools:10.15`. The 12.1 server image's documented tool invocation is `runUMTool.sh ImportRealmYAML` ([import a YAML file](https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/12.1.0?topic=startup-importing-yaml-file-into-container-testing-development)), not `CreateJMSTopic`. If the command is not found, create the two topics in Enterprise Manager.

   **Connection factory, manual.** The [Process Engine 12.1 procedure](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-configuring-process-universal-messaging) says: Enterprise Manager → Realms → umserver → JNDI tab → right-click Connection Factories → **New Connection Factory (Shared Durable)**, name `local_um`, then review the ACLs on `PEBroadcastTopic` and `PERestartTopic`. It uses Shared Durable for a single Integration Server as well as a cluster. The [12.1 overview](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-overview) adds: install and start Universal Messaging first. No command-line equivalent for the factory was found for the 12.1 image. A YAML schema for those topics was not found either, so this track does not ship a `realm.yaml`.

4. **MSR.** `render-config.sh` writes `config/application.properties`. Compose mounts it and sets `SAG_IS_CONFIG_PROPERTIES` and `SAG_IS_LICENSE_FILE`. Those two variables are in the 12.1 environment-variables page. The [11.1 Docker template page](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/11.1.0?topic=ucvtmr-providing-configuration-variables-template-when-starting-docker-container) shows the same idea: mount a properties file, point `SAG_IS_CONFIG_PROPERTIES` at it. The mount paths `/config` and `/license` are paths this compose file chooses. They are not IBM install paths. The chart's default install directory is `/opt/softwareag/IntegrationServer`. The 12.1 license example uses `/opt/webmethods/IntegrationServer/config/licenseKey.xml`. This stack does not depend on either, because the environment variables carry the paths.

   `peproperty.watt.prt.externalcluster=true`, `uploadMetadata=true` and `optimizeBrokerURL` are the example's Process Engine settings ("running as external Cluster", "push BPM models to database", the UM URL). All three keys are also in the [Process Engine 12.1 template table](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=cmpe-configuring-process-engine-properties-using-msr-configuration-variables-template) (External Cluster, Upload Model, JMS Server URL). Client-side queuing is off (`useCSQ=false`, `csqSize=0`) because the chart says to enable CSQ only with a stateful set, and this compose file is not one. `statisticsdatacollector.monitorConfig.enabled=false` is the example's choice (they use Grafana instead). Remove that line if you want the server's own statistics page. `monproperty.wm.monitor.*` and the Central Users pool are left out because there is no My webMethods Server.

### 5. Check that it works

- `docker compose ps` shows `db` and `um` healthy or running, and `msr` running after the engine profile starts.
- Open `http://localhost:5555`. The 12.1 Docker guide says the primary port is 5555. It does not state the Administrator password. `SAG_IS_ADMIN_PASSWORD` can set one ([environment variables](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-environment-variables)). This example does not set it, so the password is whatever was built into your image. Do not assume it is `manage`; that password in the helm example is the **database** password.
- In Integration Server Administrator, open **Settings → JDBC Pools** and confirm the `pe`, `pa` and `archive` pools connect, and that the functional alias `Archiving` points at `archive` (the `jdbcfunc.Archiving` line in the template). The menu path is the one an [IBM Integration Server 10.11 page](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/10.11.0?topic=support-configuring-webmethods-mobile) uses; it was not re-checked on 12.1. The [Monitor 12.1 archive page](https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=settings-configuring-archive-database) only says to connect the Archive database to Integration Server and points to the Integration Server Administrator's Guide.
- Confirm the `WmPRT` package is installed. The installer guide uses that package name for the Process Engine. The exact click-path for the package list was not re-checked for 12.1.
- If the server log says the JNDI name `PEBroadcastTopic` was not found, the topics or the `local_um` factory are missing. That failure is described in [this IBM community thread](https://community.ibm.com/community/user/discussion/jms-exception), which points back at the "Configuring Process Engine for Universal Messaging" chapter.

A passing check is: the server is up, `WmPRT` is present, the three pools connect, and the two topics exist. It is not yet a running business process. Building one is the next section.

## Tear down

```bash
./scripts/down.sh
```

That is `docker compose --profile engine down -v`. The `-v` deletes the PostgreSQL volume, so the next start needs DCC again.

## Build the course's process in Designer

This folder does **not** include a process project. A Designer project that had not been built and opened in Designer 12.1 would be a guess, so it is not here.

Build the same purchase-approval process as the [30-minute lab](../../index.html#lab), on the server you just started:

| Lab step | Real component | In this stack |
| --- | --- | --- |
| Process project and BPMN in Designer | Designer, talking to this Integration Server / MSR | Designer is on your workstation. It is not a container here |
| Message start, publish a document | Process Engine subscription trigger, generated at build | Yes, once `WmPRT` is running and the model is uploaded |
| User task, My Inbox, Accept, Complete | Task Engine on My webMethods Server | **No.** The helm example treats MWS as optional. The lab's inbox does not exist until you add it |
| Exclusive gateway on the decision | Process Engine, after the task returns | Needs the task, so not on this stack alone |
| Build and upload | Designer → the server. `peproperty.watt.prt.uploadMetadata=true` is the example's "push BPM models to database" | Upload can target this MSR. A new version is disabled by default, but Designer can enable it during build and upload ([Monitor 12.1](https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=models-enabling-disabling-process-model-versions)) |
| Execution Enabled | Monitor: the Business Processes page in My webMethods, or the service [`pub.monitor.process.modelControl:changeModelEnabled`](https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=folder-pubmonitorprocessmodelcontrolchangemodelenabled) | The page needs MWS, which is not here. Two documented routes skip that page: enable during build and upload in Designer, or call `changeModelEnabled` (package `WmMonitor`, which product code `Monitor` adds). ❓ Neither was run, and whether Monitor's services work with no My webMethods Server configured was not checked |
| Follow the instance | Monitor reads the Process Audit database | The `ProcessAudit` component is created here. The screens that read it live in My webMethods. [Installer 12.1](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=requirements-process-engine-database-components) says Monitor reads ProcessAudit |

The loan simulator on the course site is the same shape (start, a decision, a person, an end) drawn in the browser. On a real server the decision is a rule task or a service step, and the person is a user task. webMethods Business Rules (`WmBusinessRules`) is **not** in the product-code list `MSC,wmprt,PIEContainerExternalRDBMS,Monitor`. Hot Deploy from the decision lab is a Business Rules feature. It is not part of this image unless you add that product yourself. That addition is not documented in the process-engine example, so this track does not invent the product code.

What you can honestly run on this minimal engine: a process whose steps are Integration Server services, once the model is built, uploaded and enabled. Enabling has two documented routes that do not use the My webMethods page (above), so it may not need My webMethods Server; that is not verified. Any user task does need it, because the Task Engine runs there. Quality of service (Optimize Locally, Volatile Transition Documents, Volatile Tracking) is set on the model in Designer, not in `docker-compose.yml`. The course's [quality-of-service topic](../../index.html#knowledge) cites the product docs for those settings.

## Helm, if you are on Kubernetes

`helm/values-sketch.yaml` repeats the published process-engine values with these database names filled in, and one fix: the first topic command ends with `;`, so both topics are created (see #115 under Topics). Install the chart the way its README shows (`helm install wm-msr webmethods/microservicesruntime`), pass this file with `-f`, and still provide a license and an image you built. The sketch does not override `image.repository`. If you do not, the chart default `sagcr.azurecr.io/webmethods-microservicesruntime:10.15` is what that README says you get, and that default is not the Process Engine image.

The sketch keeps the example's post-install job on `sagcr.azurecr.io/universalmessaging-tools:10.15`. The tag `10.15` is the one in the chart. It was not replaced with `12.1`, because that tag was not seen on that image name.

## What was not verified

- This repository did not log in to `cp.icr.io` or `containers.webmethods.io`, did not pull an IBM image, and did not run Universal Messaging or Microservices Runtime. PostgreSQL and the scripts were run; see [Verification status](#verification-status).
- Enabling a model version on this stack without My webMethods: Designer's enable-on-upload, or `changeModelEnabled`.
- Whether the two JMS aliases may share the client ID `run-for-real`. This copies the helm example, which uses the release name for both.
- The **Settings → JDBC Pools** menu path on 12.1 (seen on a 10.11 page).
- `CreateJMSTopic` on the 12.1 `universalmessaging-server` image (the command is from the 10.15 tools image).
- A CLI or YAML form for the `local_um` connection factory on 12.1.
- That 12.1 `dbConfigurator.sh` accepts `-d pgsql` with a `jdbc:wm:postgresql://` URL, and that every component name from the 10.15 preparing page is spelled the same in 12.1. `-pc` is the documented way to list them.
- That product codes `MSC,wmprt,PIEContainerExternalRDBMS,Monitor` are unchanged in the 12.1 installer. They are the codes in the published helm example, next to a 10.15 DCC tag.
- The Administrator password inside your image.
- Any PostgreSQL major version. `postgres:16` is not an IBM tag.
- That `containers.webmethods.io` (`sagcr.azurecr.io`) and `cp.icr.io` are the same catalog.

## Sources

- [microservicesruntime/examples/process-engine/README.md](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/README.md) and [values.yaml](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/values.yaml)
- [microservicesruntime/helm/README.md](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/helm/README.md) (registry, license, default image, product codes for a custom image)
- [Using Integration Server with Docker, 12.1](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-using-integration-server-docker)
- [Environment variables, 12.1](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-environment-variables)
- [Configuration variables template assets, 12.1](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-configuration-variables-template-assets)
- [Providing a template when starting a container, 11.1](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/11.1.0?topic=ucvtmr-providing-configuration-variables-template-when-starting-docker-container)
- [Universal Messaging 12.1, FIPS container example](https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/12.1.0?topic=containers-running-in-fips-140-3-mode) (image name, ports)
- [Import a YAML file into a UM container, 12.1](https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/12.1.0?topic=startup-importing-yaml-file-into-container-testing-development)
- [Download UM images from the entitled registry, 11.1](https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/11.1.0?topic=uumc-downloading-universal-messaging-container-images-from-entitled-registry)
- [Process Engine database components, Installer 12.1](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=requirements-process-engine-database-components)
- [Database Component Configurator command, Installer 11.1](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/11.1.0?topic=configurator-database-component-command)
- [Preparing for database component creation, Installer 10.15](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/10.15.0?topic=premises-preparing-database-component-creation)
- [Character set and sort order, Installer 12.1](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=rdbmss-character-set-sort-order)
- [Process Engine overview, 12.1](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-overview)
- [Configuring Process Engine for Universal Messaging, 12.1](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-configuring-process-universal-messaging) (`local_um`, Shared Durable, topic ACLs)
- [Process Engine properties in an MSR configuration variables template, 12.1](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=cmpe-configuring-process-engine-properties-using-msr-configuration-variables-template)
- [Enabling and disabling process model versions, Monitor 12.1](https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=models-enabling-disabling-process-model-versions) · [`changeModelEnabled`, Monitor 12.1](https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=folder-pubmonitorprocessmodelcontrolchangemodelenabled)
- [Configuring the Archive database, Monitor 12.1](https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=settings-configuring-archive-database)
- [Settings > JDBC pools, Integration Server 10.11](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/10.11.0?topic=support-configuring-webmethods-mobile) (menu path)
- [About runtime-based deployment, Deployer 12.1](https://www.ibm.com/docs/en/webmethods-integration/webmethods-deployer/12.1.0?topic=runtimes-about-runtime-based-deployment) (`WmPRT` is installed, not deployed)
