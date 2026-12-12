const {makeApp}=require('./app.cjs');
const {logger}=require('./telemetry.cjs');
const server=makeApp().listen(Number(process.env.PORT||8080),'0.0.0.0',()=>logger.info('Snack Quest listening'));
process.on('SIGTERM',()=>server.close(()=>process.exit(0)));
