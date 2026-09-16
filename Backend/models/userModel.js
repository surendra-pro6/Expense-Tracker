import { request } from "express";
import mongoose from "mongoose";

const userschema = new mongoose.Schema({
    name: {
        type : String,
        required : true,
    },
    email: {
        type : String,
        required : true,
        unique : true
    },
    password: {
        type: String,
        required: true
    }
});

const userModel = mongoose.model.user || mongoose.model("user", userschema);

export default userModel;