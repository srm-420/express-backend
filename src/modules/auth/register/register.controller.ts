import type { Request, Response } from "express";
import { userService } from "./register.services";

 const userController = async (req:Request,res:Response) => {
   try{
    const users = await userService(req.body);

   return res.status(200).json({
        success:true,
        message:'User registered successfully',
        data:users
    })

   }catch(error:any){
      return res.status(500).json({
         success:false,
         message:"Internal Server Error",
         errors:error.message
      })
   }

}

export default userController;