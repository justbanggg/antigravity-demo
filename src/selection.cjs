const {cached}=require('./catalog.cjs');
module.exports=async function select(category) {return {items:await cached(category),variant:'cached'};};
