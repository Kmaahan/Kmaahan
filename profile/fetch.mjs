import fs from 'node:fs'
import config from './config.json' with {type:'json'}
const token=process.env.GITHUB_TOKEN
if(!token){console.log('No token. Keeping local preview data.');process.exit(0)}
let cursor=null,user,repos=[]
do {
 const query=`query($login:String!,$cursor:String){user(login:$login){
 followers{totalCount}
 contributionsCollection{totalCommitContributions totalIssueContributions totalPullRequestContributions contributionCalendar{weeks{contributionDays{date contributionCount}}}}
 repositories(first:50,after:$cursor,ownerAffiliations:[OWNER],privacy:PUBLIC,isFork:false){
 pageInfo{hasNextPage endCursor} nodes{stargazerCount languages(first:100){edges{size node{name}}}}}
 }}`
 const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{cursor,login:config.username}})})
 const result=await response.json()
 if(!response.ok||result.errors)throw Error(JSON.stringify(result.errors||response.status))
 user=result.data.user
 repos.push(...user.repositories.nodes)
 const page=user.repositories.pageInfo
 cursor=page.hasNextPage?page.endCursor:null
}while(cursor)
const c=user.contributionsCollection, languages={}
let stars=0
for(const repo of repos){
 stars+=repo.stargazerCount
 for(const {size,node} of repo.languages.edges)languages[node.name]=(languages[node.name]||0)+size
}
fs.mkdirSync('profile/data',{recursive:true})
fs.writeFileSync('profile/data/github.json',JSON.stringify({stats:[c.totalCommitContributions,c.totalPullRequestContributions,c.totalIssueContributions,stars,repos.length,user.followers.totalCount],languages,days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays)}))
