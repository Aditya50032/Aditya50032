import fs from 'node:fs'
const token=process.env.GITHUB_TOKEN
if(!token){ console.log('No token. Keeping cached data or labelled samples.');process.exit(0) }
const {user}=JSON.parse(fs.readFileSync('profile/config.json'))
async function query(q,variables){
 const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query:q,variables})})
 if(!res.ok) throw Error('GitHub '+res.status)
 const {errors,data}=await res.json()
 if(errors||!data?.user) throw Error(JSON.stringify(errors||'Unknown user'))
 return data.user
}
const info=await query(`query($user:String!){user(login:$user){
 followers{totalCount}
 contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions
 contributionCalendar{weeks{contributionDays{date contributionCount}}}}
}}`,{user})
const c=info.contributionsCollection, days=c.contributionCalendar.weeks.flatMap(w=>w.contributionDays)
const languages={}
let after=null,stars=0,repos=0
do{
 const {repositories:r}=await query(`query($user:String!,$after:String){user(login:$user){
 repositories(first:30,after:$after,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false){
 pageInfo{hasNextPage endCursor} nodes{stargazerCount languages(first:40,orderBy:{field:SIZE,direction:DESC}){totalSize edges{size node{name}}}}
 }}}`,{user,after})
 for(const repo of r.nodes){
  stars+=repo.stargazerCount; repos++
  let other=repo.languages.totalSize
  for(const {node,size} of repo.languages.edges){languages[node.name]=(languages[node.name]||0)+size;other-=size}
  if(other) languages.Other=(languages.Other||0)+other
 }
 after=r.pageInfo.hasNextPage?r.pageInfo.endCursor:null
}while(after)
fs.mkdirSync('profile/data',{recursive:true})
fs.writeFileSync('profile/data/github.json',JSON.stringify({user,days,languages,followers:info.followers.totalCount,stats:[c.totalCommitContributions,c.totalPullRequestContributions,c.totalIssueContributions,stars,repos]}))
