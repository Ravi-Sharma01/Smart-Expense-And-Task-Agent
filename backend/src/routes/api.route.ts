import {Router} from 'express'
import z, { success } from 'zod'
import type{Response, Request} from 'express'
import {prisma} from '../config/db.config.js'
import {runExpenseTaskAgent} from '../agent/runAgent.js'
import { error } from 'node:console'
import { run } from 'node:test'

const router = Router();

const chatBodySchema = z.object({
    message: z.string().min(1, "message cannot be empty").max(1000),
})

async function getdefaultUser() {
    return prisma.user.findFirst();
}


router.post('/chat', async(req:Request, res:Response)=>{
    try {
        const parsed = chatBodySchema.safeParse(req.body);
        if(!parsed.success){
            return res.status(400).json({
                success:false,
                error:parsed.error.issues[0]?.message,
            })
        }

        const user = await getdefaultUser();
        if(!user){
            return res.status(404).json({
                success: false,
                error:"no user found"
            })
        }

        const result = await runExpenseTaskAgent(user.id, parsed.data.message)
        return res.status(200).json({
            success:true,
            ...result,
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success:false,
            error:"failed to process ai request"
            
        })
    }
})
export default router;