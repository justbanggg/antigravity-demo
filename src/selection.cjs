const {baseline}=require('./catalog.cjs');
module.exports=async function select(category) {return {items:await baseline(category),variant:'baseline',flagSource:'not-evaluated'};};
