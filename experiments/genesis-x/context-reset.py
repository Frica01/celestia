import os, subprocess as sp, json, pathlib, re, hashlib, datetime, urllib.parse, tempfile
R='Frica01/celestia'
assert os.environ['GITHUB_REPOSITORY'].lower()==R.lower()
assert os.environ['GITHUB_REF']=='refs/heads/experiment/art-reset-ix'
run_id=int(os.environ['GITHUB_RUN_ID'])
root=pathlib.Path(tempfile.mkdtemp(prefix='celestia-reset-'))
def cmd(*args,**kw):
 return sp.check_output(args, text=True, **kw).strip()
def api(endpoint):
 return json.loads(cmd('gh','api',endpoint))
def pages(endpoint,key=None):
 result=json.loads(cmd('gh','api','--paginate','--slurp',endpoint))
 return [x for page in result for x in (page[key] if key else page)]
def list_branches():
 return {x['name']:x for x in pages(f'repos/{R}/branches?per_page=100')}
def list_runs():
 return pages(f'repos/{R}/actions/runs?per_page=100','workflow_runs')
def dump(name,data):
 p=root/name;p.write_text(json.dumps(data,ensure_ascii=False,indent=2));return p
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def active_branches(runs):
 return {x.get('head_branch') for x in runs if x['status']!='completed'}
def pr_branches():
 prs=pages(f'repos/{R}/pulls?state=open&per_page=100')
 return {p['base']['ref'] for p in prs}|{p['head']['ref'] for p in prs if (p['head'].get('repo') or {}).get('full_name','').lower()==R.lower()}
def keep_set(branches,runs):
 repo=api(f'repos/{R}')
 # Fail closed if Pages source cannot be verified; no destructive work in that case.
 page=api(f'repos/{R}/pages')
 keep={repo['default_branch'],'experiment/art-reset-ix','gh-pages','develop','mobile-genesis'}
 if page.get('source'):keep.add(page['source']['branch'])
 keep|=active_branches(runs)|pr_branches()
 keep|={n for n,x in branches.items() if x['protected'] or n.startswith(('release/','stable/','freeze/','rollback/','baseline/','preview/'))}
 # Inspect retained workflow/config/script references; keep literal branch dependencies.
 # Branch-specific push triggers are conservatively retained as dependencies.
 refs=[n for n in keep if n in branches]
 for n in refs:
  ref='refs/remotes/origin/'+n
  p=sp.run(['git','grep','-I','-h','-E','(experiment/|fix/|chapter/|verify/|evidence/|research/|diagnostic/)',''+ref,'--','.github/workflows','scripts','experiments'],text=True,capture_output=True)
  if p.returncode not in (0,1):raise RuntimeError(p.stderr)
  for name in branches:
   if name not in keep and re.search(r'(?<![A-Za-z0-9_/-])'+re.escape(name)+r'(?![A-Za-z0-9_/-])',p.stdout):keep.add(name)
 return keep,page
branches=list_branches()
runs=list_runs()
artifacts=pages(f'repos/{R}/actions/artifacts?per_page=100','artifacts')
cmd('git','fetch','--prune','origin','+refs/heads/*:refs/remotes/origin/*','+refs/tags/*:refs/tags/*')
# Snapshot every branch, and verify all remote tracking refs against API SHA.
for n,b in branches.items():
 assert cmd('git','rev-parse','refs/remotes/origin/'+n)==b['commit']['sha'],n
keep,page=keep_set(branches,runs)
candidate={n:b['commit']['sha'] for n,b in branches.items() if n not in keep and n.startswith(('experiment/','fix/','chapter/','verify/','evidence/','research/','diagnostic/'))}
manifest=dump('branch-manifest.json',{'repository':R,'run':run_id,'all_heads':{n:b['commit']['sha'] for n,b in branches.items()},'keep':sorted(x for x in keep if x),'delete_candidates':candidate,'pages_source':page.get('source'),'pages_build_type':page.get('build_type')})
bundle=root/'celestia-branches.bundle'
refs=['refs/remotes/origin/'+n for n in branches]
cmd('git','bundle','create',str(bundle),*refs)
cmd('git','bundle','verify',str(bundle))
heads={line.split(' ',1)[1]:line.split(' ',1)[0] for line in cmd('git','bundle','list-heads',str(bundle)).splitlines()}
assert all(heads.get('refs/remotes/origin/'+n)==b['commit']['sha'] for n,b in branches.items())
# Verify the bundle in a new repository, not merely against the original checkout.
mirror=root/'restore.git'
cmd('git','init','--bare',str(mirror))
cmd('git','-C',str(mirror),'fetch',str(bundle),'+refs/remotes/origin/*:refs/heads/*')
for n,b in branches.items():assert cmd('git','-C',str(mirror),'rev-parse','refs/heads/'+n)==b['commit']['sha']
# CI: never delete any run with an existing artifact; retain deployments, failed runs and recent runs.
artifact_runs={a.get('workflow_run',{}).get('id') for a in artifacts if a.get('workflow_run')}
explicit={49209817632,49216914203,49209319543,49237095125,49245209683,49247757373,49255211229,49260059888,run_id}
latest=set()
bywf={}
for x in sorted(runs,key=lambda x:x['created_at'],reverse=True):
 k=x['workflow_id']; bywf[k]=bywf.get(k,0)+1
 if bywf[k]<=2:latest.add(x['id'])
cutoff=datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(hours=24)
ci_candidates=[x for x in runs if x['status']=='completed' and x['conclusion'] in ('success','cancelled','skipped') and x['id'] not in artifact_runs|explicit|latest and not re.search(r'pages|deploy|publish|release',x.get('name','')+' '+x.get('path',''),re.I) and datetime.datetime.fromisoformat(x['created_at'].replace('Z','+00:00'))<cutoff]
# Limit first pass; metadata retained, failed logs untouched. Avoid deleting any run whose log cannot be archived.
ci_candidates=sorted(ci_candidates,key=lambda x:x['created_at'])[:25]
import zipfile
ci_archive=root/'ci-history.zip'
ci_ready=[]
with zipfile.ZipFile(ci_archive,'w',compression=zipfile.ZIP_DEFLATED) as z:
 z.writestr('inventory.json',json.dumps({'total_runs':len(runs),'artifact_count':len(artifacts),'retained_artifact_run_ids':sorted(artifact_runs),'candidates':ci_candidates},indent=2))
 for x in ci_candidates:
  try:
   log=sp.check_output(['gh','api',f"repos/{R}/actions/runs/{x['id']}/logs"],timeout=30)
   import io
   with zipfile.ZipFile(io.BytesIO(log)) as l: assert l.testzip() is None
   z.writestr(str(x['id'])+'/logs.zip',log);ci_ready.append(x['id'])
  except Exception as e:print('keep CI',x['id'],type(e).__name__,flush=True)
 z.writestr('archived-run-ids.json',json.dumps(ci_ready))
assets=[bundle,manifest,ci_archive]
checks=root/'SHA256SUMS'
checks.write_text(''.join(f'{sha(p)}  {p.name}\n' for p in assets))
tag='archive/context-reset-'+str(run_id)
# Durable GitHub release assets, not Actions artifacts. Verify downloaded bytes before any deletion.
cmd('gh','release','create',tag,*map(str,assets+[checks]),'--repo',R,'--target',os.environ['GITHUB_SHA'],'--title','CELESTIA context reset archive '+str(run_id),'--notes','Verified complete branch-head Git bundle, branch manifest and selected historical CI logs. Preserve this archive. Restore: git fetch celestia-branches.bundle refs/remotes/origin/BRANCH:refs/heads/BRANCH.','--prerelease','--latest=false')
verified=root/'verified';verified.mkdir()
cmd('gh','release','download',tag,'--repo',R,'--dir',str(verified))
for p in assets+[checks]:assert sha(p)==sha(verified/p.name),p.name
# Refresh protection, PR and running-workflow inventory before deletion.
fresh=list_branches();fresh_runs=list_runs()
fresh_keep=active_branches(fresh_runs)|pr_branches()|{n for n,b in fresh.items() if b['protected']}
current_page=api(f'repos/{R}/pages')
assert current_page.get('source')==page.get('source')
deleted=[];skipped=[]
out=pathlib.Path('cleanup-proof');out.mkdir(exist_ok=True)
def report():
 data={'archive_tag':tag,'archive_url':f'https://github.com/{R}/releases/tag/{tag}','archive_sha256':{p.name:sha(p) for p in assets},'initial_branch_count':len(branches),'candidate_count':len(candidate),'deleted_branches':deleted,'skipped':skipped,'deleted_ci':deleted_ci,'ci_candidates_archived':ci_ready}
 (out/'cleanup-report.json').write_text(json.dumps(data,indent=2))
deleted_ci=[]
report()
for n,old in candidate.items():
 if n in fresh_keep or n not in fresh or fresh[n]['commit']['sha']!=old:
  skipped.append({'branch':n,'reason':'changed or active'});continue
 # Exact lease prevents deleting branch that changed since the verified archive.
 p=sp.run(['git','push','--force-with-lease=refs/heads/'+n+':'+old,'origin',':refs/heads/'+n],text=True,capture_output=True)
 if p.returncode==0:deleted.append(n)
 else:skipped.append({'branch':n,'reason':p.stderr[-500:]})
 report()
 # Limit destructive pass to 120 archived branches within the workflow budget.
 if len(deleted)>=120:break
# Refresh artifact map. No run with an artifact may be deleted.
fresh_artifacts=pages(f'repos/{R}/actions/artifacts?per_page=100','artifacts')
protected_runs={a.get('workflow_run',{}).get('id') for a in fresh_artifacts if a.get('workflow_run')}
for ident in ci_ready:
 if ident in protected_runs:continue
 x=api(f'repos/{R}/actions/runs/{ident}')
 if x['status']!='completed' or x['conclusion'] not in ('success','cancelled','skipped'):continue
 p=sp.run(['gh','api','-X','DELETE',f'repos/{R}/actions/runs/{ident}'],capture_output=True,text=True)
 if p.returncode==0:deleted_ci.append(ident)
 else:skipped.append({'ci':ident,'reason':p.stderr[-500:]})
 report()
report()
print((out/'cleanup-report.json').read_text(),flush=True)
