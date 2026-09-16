import mongoose from 'mongoose'

export const connectDB = async()=>{
    await mongoose.connect("mongodb+srv://surendrakaler1234_db_user:CGEEFQJjQUO844gT@cluster0.q5zlrkj.mongodb.net/Expense")
    .then(()=> console.log("DB CONNECTED"));
}
