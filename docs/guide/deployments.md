# Environments and deployments

An environment is a place that you deploy to, such as `staging` or `production`. It can
have its own secrets, and you can ask people to approve jobs before they start.

## Deploy from a workflow

Add `environment` to the job:

```yaml
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://example.com
    steps:
      - uses: actions/checkout@v4
      - run: ./deploy.sh
        env:
          DEPLOY_KEY: ${{ secrets.DEPLOY_KEY }}
```

If the environment doesn't exist, it's created when the job starts.

Select **Actions**, and then **Deployments** to see what is deployed where, and who
started it.

## Protect an environment

You need admin access. Go to **Settings > Environments** and select the environment.

| Setting | What it does |
| --- | --- |
| **Reviewers** | One of up to 6 people or teams has to approve each job before it starts |
| **Prevent self review** | People can't approve runs that they started |
| **Wait timer** | Jobs wait for some minutes before they start |
| **Branches and tags** | Jobs from other branches and tags fail |
| **Let administrators bypass the protection** | They can start a job without an approval and without waiting |

Reviewers get a notification. To approve or reject a job, they open the run. A job that
nobody approves fails after 30 days.

## Secrets of an environment

Secrets and variables on the page of an environment are only for jobs that use it. They
replace the ones of the repository with the same name. So the same workflow can deploy
to several places:

```yaml
jobs:
  deploy:
    strategy:
      matrix:
        place: [staging, production]
      max-parallel: 1
    runs-on: ubuntu-latest
    environment: ${{ matrix.place }}
    steps:
      - run: ./deploy.sh "${{ vars.SERVER }}"
```

## Sign in without stored keys

Cloud providers such as AWS, Google Cloud and Azure can trust the ID tokens of your
jobs. An ID token says which repository, branch and environment a job belongs to, and
expires after five minutes.

1. In the settings of the provider, add an OpenID Connect provider with this address:

   ```text
   https://git.example.com/_services/token
   ```

   The provider has to be able to reach your server to get its public keys.

2. Allow a subject. It's one of these:

   | Job | Subject |
   | --- | --- |
   | With an environment | `repo:ada/engine:environment:production` |
   | Of a pull request | `repo:ada/engine:pull_request` |
   | Of a branch | `repo:ada/engine:ref:refs/heads/main` |
   | Of a tag | `repo:ada/engine:ref:refs/tags/v1.0` |

3. Give the job the permission:

   ```yaml
   permissions:
     id-token: write
     contents: read
   ```

4. Use the action of the provider to sign in, or get the token yourself:

   ```yaml
   - shell: zuri
     run: |
       import tango

       tango.set_variable('ID_TOKEN', tango.id_token('https://vault.example.com'))
   ```

## Deployments of other programs

Programs that deploy without workflows can create deployments with the
[API](api.md). Webhooks and workflows get the events `deployment` and
`deployment_status`.
