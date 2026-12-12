const {buggy}=require('./catalog.cjs');
module.exports=async function select(category) {return {items:await buggy(category),variant:'buggy',flagSource:'not-evaluated'};};
