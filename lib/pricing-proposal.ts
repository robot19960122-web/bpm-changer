// Design proposal only: not a trusted account entitlement or quota implementation.
export const pricingProposal = [
 {name:'Free',price:'$0',period:'Free daily allowance',finder:1,changer:1,size:10,minutes:3,window:'per day',note:'Local free limits · paid plans proposed',recommended:false},
 {name:'Pro',price:'$9.90',period:'per month after the introductory month',finder:300,changer:100,size:100,minutes:20,window:'per billing month',note:'First month $4.99, then $9.90/month',recommended:true},
 {name:'Pro+',price:'$19.90',period:'per month',finder:1000,changer:400,size:200,minutes:60,window:'per billing month',note:'For frequent practice and longer tracks',recommended:false},
] as const;
