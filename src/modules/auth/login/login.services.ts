import bcrypt from 'bcrypt';
import pool from '../../../config/db';
import AppError from '../../../utils/AppError';
import jwt from 'jsonwebtoken';
import config from '../../../config/en';

const verifyUser = async (payload:{email:string,password:string}) => {

       const {email,password} = payload;

       const query = `
       SELECT id,name,email,password,role FROM users 
       WHERE email=$1
       
       `
       const value = [email]

       const user = await pool.query(query,value);

       if(!user) {
         throw new AppError("Invalid email or password",401)
       }

       const haspassword = user.rows[0].password;

       const isValid = await bcrypt.compare(password,haspassword);

       if(!isValid) {
        throw new AppError("Invalid password",401);
       }
     
   const userData = user.rows[0]

   const jwtPayload = {
       id:userData.id,
       role:userData.role
   }

    const token = jwt.sign(jwtPayload, config.jwtSecret as string, {
         expiresIn: config.jwtExpires as NonNullable<jwt.SignOptions["expiresIn"]>
    })

    const {password: _ ,...safeUser} = userData;

    const returnVal = {
       token,user:safeUser
    }
   
    return returnVal;
       
}

export default verifyUser;