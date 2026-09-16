import * as XLSX from 'xlsx';

export const exportToExcel = (data, fileName = "transaction")=>{
    if(!data || data.length === 0){
        alert("No data to export!");
        return ;
    }

    try {
        const worksheet = XLSX.utils.json_to_sheet(data);
        // Create a workbook
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Transaction");

        // Generate a Excel file and trigger download
        XLSX.writeFile(workbook, `${fileName}.xlsx`, {
            bookType: 'xlsx',
            type: 'arrey'
        });
    } catch (err) {
        console.error("Export error: ", err);
        alert("Error in exporting data. Please try again")
    }
}