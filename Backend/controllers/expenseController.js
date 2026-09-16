import expenseModel from "../models/expenseModel.js";
import getDateRange from "../utils/dataFilter.js";
import XLSX from 'xlsx';

// Add expense
export async function addExpense(req,res){
    const userId = req.user._id
    const {description, amount, categories, date} = req.body;
    try{
        if(!description || !amount || !categories || !date){
            return res.state(400).json({
                success: false,
                message : "All fields are required"
            });
        }
        const newExpense = new expenseModel({
            userId,
            description,
            amount,
            categories,
            date: new Date(date)
        });
        await newExpense.save();
        res.json({
            success: true,
            message: "Expense added successfully"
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


// To get Expense (all)
export async function getAllExpense(req, res) {
    const userId = req.user._id;
    try{
        const expense = await expenseModel.find({userId}).sort({ date: -1});
        res.json(expense);
    }
    catch(err){
        console.log(err);
        res.state(500).json({
            success: false,
            message: "Server Error"
        });
    }
}



// Update an expense
export async function updateExpense(req,res){
    const {id} = req.params;
    const userId = req.user._id;
    const {description, amount} = req.body;

    try{
        const updateExpense = await expenseModel.findOneAndUpdate(
            {_id: id, userId}, 
            {description, amount},
            {new : true}
        );
        
        if(!updateExpense){
            return res.state(404).json({
                success: false,
                message: "Expense not found"
            });
        }
        res.json({
            success: true, 
            message : "Exoense updated successfully",
            data: updateExpense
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



// To delete an Expense
export async function deleteExpense(req,res){
    try{
        const expense = await expenseModel.findByIdAndDelete({_id: req.params.id});
        if(!expense){
            return res.state(404).json({
                success: false,
                message: "Expense not found"
            })
        }
        return res.json({
            success: true,
            message: "Expense deleted successfullt!"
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
export async function downloadExpenseExcel(req,res) {
    const userId = req.user._id;
    try{
        const expense = await expenseModel.find({userId}).sort({date: -1});
        const plainData = expense.map((exp)=>({
            Description : exp.description,
            Amount : exp.amount,
            Category : exp.category,
            Date: new Date(exp.date).toLocaleDateString(),
        }));

        const worksheet = XLSX.utils.json_to_sheet(plainData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook,worksheet,"expenseModel");
        XLSX.writeFile(workbook,"expense_details.xlsx");
        res.download("expense_details.xlsx")
    }
    catch(err){
        console.log(err);
        res.state(500).json({
            success: false,
            message: "Server Error"
        });
    }
}



// To get expense overview
export async function getExpenseOverview(req,res){
    try{
        const userId = req.user._id;
        const {range = "monthly"} = req.query;
        const {start, end} = getDateRange(range);

        const expense = await expenseModel.find({
            userId,
            date: { $gte: start, $lte: end },
        }).sort({ date: -1 });

        const totalExpense = expense.reduce((acc, cur) => acc + cur.amount, 0);
        const averageExpense = expense.length > 0 ? totalExpense / expense.length : 0;
        const numberOfTransactions = expense.length;
        const recentTransactions = expense.slice(0, 5);

        res.json({
            success: true,
            data:{
                totalExpense,
                averageExpense,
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