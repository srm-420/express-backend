import type { Request, Response } from "express";
import verifyUser from "./login.services";


const loginHandler = async (req:Request,res:Response) => {

        const isUser = await verifyUser(req.body);
                
      return  res.status(200).json({
        success:true,
        message:"Login Successfull",
        data:isUser
      })
}

export default loginHandler;