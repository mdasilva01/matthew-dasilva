"""small_model.py's MLP (same inputs, split, loss and stopping) in PyTorch, then what the site's map needs."""
import json,sys,time,numpy as np,pandas as pd,torch
R,OUT=sys.argv[1:3]; torch.manual_seed(0); rng=np.random.default_rng(0); t0=time.time()
G=pd.read_pickle(f"{R}/subway_network.pkl"); ids=[int(n) for n in G.nodes]; pos={n:i for i,n in enumerate(G.nodes)}
t=pd.concat([pd.read_parquet(f"{R}/final_data/temporal_{y}.parquet",columns=["station_complex_id","transit_timestamp","ridership"]) for y in (2023,2024)])
Y=t.pivot(index="transit_timestamp",columns="station_complex_id",values="ridership").reindex(columns=ids).sort_index()
Y=Y.reindex(pd.date_range(Y.index.min(),Y.index.max(),freq="h")).fillna(0.0); ix=Y.index
V=Y.values.astype(np.float32); T,N=V.shape
A=np.zeros((N,N),np.float32)
for n in G.nodes:
    for m in G.neighbors(n): A[pos[n],pos[m]]=1
d=A.sum(1,keepdims=True); A=np.divide(A,d,out=np.zeros_like(A),where=d>0)
Vt,NB=torch.tensor(V),torch.tensor(V@A.T); hod=torch.tensor(ix.hour.values.copy()).long(); dow=torch.tensor(ix.dayofweek.values.copy()).long()
eye24,eye7=torch.eye(24),torch.eye(7)
def X(h,s):
    own=torch.stack([Vt[h-k,s] for k in range(24,0,-1)],1); wk=torch.stack([Vt[h-168,s],Vt[h-336,s]],1); nb=torch.stack([NB[h-k,s] for k in (3,2,1)],1)
    return torch.cat([own,wk,nb,eye24[hod[h]],eye7[dow[h]]],1)
yr,mo=ix.year.values,ix.month.values; H=np.arange(T); ok=H>=336
tr=H[ok&(yr==2023)&(mo<12)]; va=H[ok&(yr==2023)&(mo==12)]; te=H[yr==2024]
net=torch.nn.Sequential(torch.nn.Linear(60,32),torch.nn.ReLU(),torch.nn.Linear(32,16),torch.nn.ReLU(),torch.nn.Linear(16,1),torch.nn.Softplus())
print("params",sum(p.numel() for p in net.parameters()),"T",T,"N",N,"train h",len(tr),"test h",len(te),flush=True)
def predict(hs):
    out=[]
    with torch.no_grad():
        for c in np.array_split(hs,max(1,len(hs)//200)):
            h=torch.tensor(np.repeat(c,N)); s=torch.arange(N).repeat(len(c)); out.append(net(X(h,s))[:,0].reshape(len(c),N))
    return torch.cat(out).numpy()
opt=torch.optim.Adam(net.parameters(),1e-3,eps=1e-7); best=(9,None); bad=0; n=len(tr)*N; tr_t=torch.tensor(tr)
for ep in range(12):
    p=torch.tensor(rng.permutation(n))
    for i in range(0,n,4096):
        j=p[i:i+4096]; h,s=tr_t[j//N],j%N
        loss=(net(X(h,s))[:,0]-Vt[h,s]).abs().mean(); opt.zero_grad(); loss.backward(); opt.step()
    v=float(np.abs(predict(va)-V[va]).mean()); print(ep,"val",round(v,5),round(time.time()-t0),"s",flush=True)
    if v<best[0]: best=(v,{k:x.clone() for k,x in net.state_dict().items()}); bad=0
    else:
        bad+=1
        if bad>=2: break
net.load_state_dict(best[1]); P=predict(te); mae=lambda a,b:float(np.abs(a-b).mean())
ap=mo[te]==4; a=te[ap]
r={"test_2024":mae(P,V[te]),"last_week_2024":mae(V[te-168],V[te]),"yesterday_2024":mae(V[te-24],V[te]),"april":mae(P[ap],V[a]),"april_last_week":mae(V[a-168],V[a]),"val":best[0]}
print(json.dumps(r,indent=1)); json.dump(r,open(f"{OUT}/results.json","w"))
np.savez_compressed(f"{OUT}/april.npz",pred=P[ap],actual=V[a[0]-168:a[-1]+1],start=str(ix[a[0]]),ids=ids)
q=V[a]; print("april actual max",q.max(),"share>1",(q>1).mean(),"pred max",P[ap].max(),"first",ix[a[0]],"last",ix[a[-1]],"n",len(a))
