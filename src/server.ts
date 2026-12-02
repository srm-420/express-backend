import {app} from "./app";

import config from './config/en';
import  createdb  from "./utils/initdb";

export const port = config.port;

function appServer(){
    app
}


appServer();

async function startServer() {
  await createdb();

  app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
  });
}

startServer();

