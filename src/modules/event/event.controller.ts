import type { Request, Response } from "express";
import { serviceAccess } from "./event.services";

const handleController = async (req:Request,res:Response) => {
        
      try{
       const organizerId = req.user?.id;

       const events = await serviceAccess.serviceHandler(req.body,organizerId);

       return res.status(200).json({
          success:true,
          message:'Event created successfully',
          data:events.rows[0]
       })

      }catch(error){
        res.status(500).json({
           success:false,
           message:"Internal Server Error"
        })
      }
    
}


const allEvent = async (req:Request,res:Response) => {
      
    try{
       const events = await serviceAccess.getAllEvent();
         
       if(!events) {
         return res.status(404).json({
            success:false,
            message:'events not found'
         })
      }

       return res.status(200).json({
         success:true,
         message:"Event retrived successfully",
         data:events.rows[0]
       })

    }catch(error){
      res.status(500).json({
           success:false,
           message:"Internal Server Error"
        })
    }


}

const getSingleEvents = async (req:Request,res:Response) => {
    
    try{
          
          const {id} = req.params
          const userid=Number(id)
          if(!userid){
            return res.status(400).json({
               success:false,
               message:'invalid id'
            })
          }
      const event = await serviceAccess.signleFromService(userid);

      if(!event) {
         return res.status(404).json({
            success:false,
            message:'event not found'
         })
      }

    return res.status(200).json({
         success:true,
         message:"Event retrived successfully",
         data:event.rows[0]
       })
    }catch(error){
      res.status(500).json({
           success:false,
           message:"Internal Server Error"
        })
    }

}

const updateEvent = async (req:Request,res:Response) => {
      
    try{
        const { id } = req.params;
    const eventId = Number(id);
    const organizerId = Number(req.user?.id || req.user?.userId);

    const newEvent = await serviceAccess.updateEventService(
      eventId,
      organizerId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: newEvent,
     })

   }catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
}


const deleteEventController = async (req: Request, res: Response) => {
  try {
    const eventId = Number(req.params.id);
    const organizerId = Number(req.user?.id);

    await serviceAccess.deleteEventService(eventId, organizerId);

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};


export const eventConroller = {
   handleController,
   allEvent,
   getSingleEvents,
   updateEvent,
   deleteEventController
}