import incomeModel from "../models/incomeModel.js";
import XLSX from "xlsx"
import getDateRange from "../utils/dataFilter.js";

// ADD Income
export async function addIncome(req,res){
    const userId = req.user._id;
    const {description, amount, categories, date} = req.body;
    try{
        if(!description || !amount || !categories || !date){
            return res.status(400).json({
                success: false,
                message : "All fields are required"
            });
        }
        const newIncome = new incomeModel({
            userId,
            description,
            amount,
            categories,
            date: new Date(date)
        });
        await newIncome.save();
        res.json({
            success: true,
            message: "Income added successfully"
        });
    }
    catch(err){
        console.log(err);
        res.state(500).json({
            success: false,
            message:"Server Error"
        })
    }
}


// To get income (all)
export async function getAllIncome(req, res) {
    const userId = req.user._id;
    try{
        const income = await incomeModel.find({userId}).sort({ date: -1});
        res.json(income);
    }
    catch(err){
        console.log(err);
        res.state(500).json({
            success: false,
            message: "Server Error"
        });
    }
}


// Update an income
export async function updateIncome(req,res){
    const {id} = req.params;
    const userId = req.user._id;
    const {description, amount} = req.body;

    try{
        const updateIncome = await incomeModel.findOneAndUpdate(
            {_id: id, userId}, 
            {description, amount},
            {new : true}
        );
        
        if(!updateIncome){
            return res.state(404).json({
                success: false,
                message: "Income not found"
            });
        }
        res.json({
            success: true, 
            message : "Income updated successfully",
            data: updateIncome
        })
    }
    catch(err){
        console.log(err);
        res.state(500).json({
            success: false,
            message: "Server Error"
        });
    }
}


// To delete an income
export async function deleteIncome(req,res){
    try{
        const income = await incomeModel.findByIdAndDelete({_id: req.params.id});
        if(!income){
            return res.state(404).json({
                success: false,
                message: "Income not found"
            })
        }
        return res.json({
            success: true,
            message: "Income deleted successfullt!"
        })
    }
    catch(err){
        console.log(err);
        res.state(500).json({
            success: false,
            message: "Server Error"
        });
    }
}


// To download the data in an excel sheet
export async function downloadIncomeExcel(req,res) {
    const userId = req.user._id;
    try{
        const income = await incomeModel.find({userId}).sort({date: -1});
        const plainData = income.map((inc)=>({
            Description : inc.description,
            Amount : inc.amount,
            Categories : inc.categories,
            Date: new Date(inc.date).toLocaleDateString(),
        }));

        const worksheet = XLSX.utils.json_to_sheet(plainData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook,worksheet,"incomeModel");
        XLSX.writeFile(workbook,"income_details.xlsx");
        res.download("income_details.xlsx")
    }
    catch(err){
        console.log(err);
        res.state(500).json({
            success: false,
            message: "Server Error"
        });
    }
}


// To get income overview
export async function getIncomeOverview(req,res){
    try{
        const userId = req.user._id;
        const {range = "monthly"} = req.query;
        const {start, end} = getDateRange(range);

        const income = await incomeModel.find({
            userId,
            date: {$gte: start, $lte: end},
        }).sort({date: -1});

        const totalIncome = income.reduce((acc, cur) => acc + cur.amount, 0);
        const averageIncome = income.length > 0 ? totalIncome / income.length : 0;
        const numberOfTransactions = income.length;

        const recentTransactions = income.slice(0, 9);

        res.json({
            success: true,
            data:{
                totalIncome,
                averageIncome,
                numberOfTransactions,
                recentTransactions,
                range
            }
        });
    }
    catch(err){
        console.log(err);
        res.state(500).json({
            success: false,
            message: "Server Error"
        });
    }
}
