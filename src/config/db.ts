
import {Pool} from 'pg';
import config from './en';

const pool = new Pool({
    connectionString:config.databaseURL
})

export default pool;




