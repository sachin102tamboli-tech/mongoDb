const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()


const app = express()

app.use(express.json())

app.use(cors())

const Postschema = mongoose.Schema({
    title:{
        type:String,
        required:[true,'Title is required field'],
        trim:true,
        minlength:[5,'title must be atleast 5 character']
    },
    content:{
        type:String,
        required:[true,'content is required field'],
        trim:true,
    },
    postId:{
        type:Number,
        default:9
    }
},
{
    timestamps:true
})

const PostModel= mongoose.model("Posts",Postschema)

const port = Number(process.env.PORT || process.env.Port || 3000)
async function startserver() {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is missing')
    }

    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
    console.log('MongoDB connected')

    app.listen(port, () => {
        console.log(`The server is running on port ${port}`)
    })
}
startserver().catch((err) => {
    console.error('Server startup failed:', err.message)
    process.exitCode = 1
})


app.get('/api/posts',async(req,res) =>{
    try{


        let post = await PostModel.find()

        res.status(200).json({
            message:'Posts Fetched',
            post:post,
            count:post.length
        }    
        )
    }
    catch(err) {

        res.status(500).json({
            message:'Internal server Error',
            err:err.message
        })
    }
})


app.get('/api/posts/:id',async (req,res) =>{
    try{
        let id = req.params.id

        let post = await PostModel.findById(id)

        if(!post) {
            return res.status(404).json({
                message:'Post not found'
            })
        }

        res.status(200).json({
            message:'Post data fetched!!',
            post:post
        })

    }
    catch(err) {

        if(err.name==='CastError'){
            return res.status(400).json({
                message:"Invalid Post Id",
                err:err.message
            })
        }

        res.status(500).json({
            message:'Internal Server Error',
            err:err.message
        })

    }
})


app.post('/api/posts',async(req,res) =>{
    try{
        let body=req.body

        let post = await PostModel.create(body)

        res.status(201).json({
            message:`New Post Is Created`,
            post:post
        })
    }
    catch (err) {
        if(err.name === 'ValidationError') {
            return res.status(400).json({
                message:'Validation Errors',
                err:err.message
            })
        }

        res.status(500).json({
            message:'Internal Server Error',
            err:err.message
        })
    }
})


app.patch('/api/posts/:id',async(req,res) =>{
    try{
        let id = req.params.id

        let body = req.body

        let post  = await PostModel.findByIdAndUpdate(id, body, {
            returnDocument: 'after',
            runValidators: true
        })

        if(!post){
            return res.status(404).json({
                message:'Post not found',
            })
        }

        res.status(200).json({
            message:`The Post With Id ${id} Is Updated Successfully!!`,
            post:post
        })
    }
    catch(err) {

        if(err.name === 'CastError') {
            return res.status(400).json({
                message:'Invalid Post Id',
                err:err.message
            })
        }


        if(err.name === 'ValidationError') {
            return res.status(400).json({
                message:'Validation Error',
                err:err.message
            })
        }


        res.status(500).json({
            message:"Internal Server Error",
            err:err.message
        })

    }

})


app.delete('/api/posts/:id',async(req,res) =>{
    try{
        let id = req.params.id

        let post = await PostModel.findByIdAndDelete(id)

        if(!post) {
            return res.status(404).json({
                message:'Post Not Found!!'
            })
        }

        res.status(200).json({
            message:'Post Deleted Successfully!!',
            post:post
        })

    }
    catch(err) {

        if(err.name === 'CastError') {
            return res.status(400).json({
                message:'Invalid Post Id',
                err:err.message
            })
        }


        res.status(500).json({
            message:'Internal Server Error',
            err:err.message
        }) 

    }
})
