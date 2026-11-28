const express= require('express')

const cors = require('cors')

const mongoose = require('mongoose')
require('dotenv').config()

const app= express()
app.use(express.json)

app.use(cors())

const postSchema = mongoose.Schema({
    title :{
        type: String,
        required : [true, 'title is required field'],
        trim : true,
        minlength : [5, 'Title must have atleast 5 characters'] 
    },

    content: {
        type : String,
        required : [true, 'Content is requ field'],
        trim : true
    },
    
    postId : {
        type : Number,
        default : 9

    }
},
{
timestamps :true
})

const PostModel = mongoose.model("Posts", postSchema)

const Port = process.env.Port || 3000

async function startserver() {
    try {
        if(!process.env.MONGODB_URI) {
            console.log('mongodb url is missing')
            throw new Error("Connection failed");
            
        }
        let MONGODB_URI = process.env.MONGODB_URI

        await mongoose.connect(MONGODB_URI)
        console.log("Mongodb Connected")

        app.listen(Port,() => {
            console.log(`The server is running on port no ${Port}`)
        })
    } 
    catch(err) {
        console.log(err.message);
        
    }
}

startserver()

app.get('/api/posts', async(req,res) => {
    try{
        let id = req.params.id
        let post = await PostModel.findById(id)

        if(!post){
            return res.status(404).json({
                message : 'Port Not Found'
            })
        }
        res.status(200).json({
            message : 'Post data touched',
            data : post
        })
    }
    catch(err){
        if(err.name === 'CastError'){
            res.status(400).json({
                message : "Invalid post id",
                err : err.message
            })

        }
        res.status(500).json({
            message : 'Internal server error',
            err : err.message
        })
    }
})

app.post('/api/posts', async(req,res) => {
    try {
        let body = req.body
        let post = await PostModel.create(body)

        res.status(201).json({
            message : 'New Post is added successfully',
            data : post
        })
    }
    catch(err){
        if(err.name === 'ValidationError'){
            res.status(400).json({
                message : "Validation Errors",
                err : err.message
            })

        }
        res.status(500).json({
            message : 'Internal server error',
            err : err.message
        })
    }
})

app.patch('/api/posts/:id', async(req,res) => {
    try {
        let id = req.params.id

        let body = req.body
        let post = await PostModel.findByIdAndUpdate(id,body, {
            returnDocument : 'after'
        })
        if(post) {
            return res.status(404).json({
                message : 'Post not found'
            })
        }

        res.status(200).json({
            message : `The post with id ${id} is updated successfully`,
            post : post
        })
    }
    catch(err){
        if(err.name === 'CastError'){
            res.status(400).json({
                message : "Invalid post id",
                err : err.message
            })

        }

        if(err.name === 'ValidationError'){
            res.status(400).json({
                message : "Validation Errors",
                err : err.message
            })

        }
        res.status(500).json({
            message : 'Internal server error',
            err : err.message
        })
    }
})

app.delete('/api/posts/:id', async(req,res) => {
    try{
        let id = req.params.id

        let post = PostModel.findOneAndDelete(id)

        if(post) {
            res.status(404).json({
                message : 'Post not found'
            })
        }
        res.status(200).json({
            message : 'Post deleted successfully',
            data : post
        })
    }
    catch(err){
        if(err.name === 'CastError'){
            res.status(400).json({
                message : "Invalid post id",
                err : err.message
            })

        }
        res.status(500).json({
            message : 'Internal server error',
            err : err.message
        })
    }
}) 

