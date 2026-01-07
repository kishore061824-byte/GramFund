import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { UploadCloud, FileSpreadsheet, CheckCircle, AlertTriangle, X } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useTranslation } from 'react-i18next';

const ImportProjects = () => {
    const [file, setFile] = useState(null);
    const [previewData, setPreviewData] = useState([]);
    const [importing, setImporting] = useState(false);
    const { register, handleSubmit, reset } = useForm();
    const { t } = useTranslation();

    const handleFileChange = (e) => {
        const uploadedFile = e.target.files[0];
        if (!uploadedFile) return;

        setFile(uploadedFile);
        parseFile(uploadedFile);
    };

    const parseFile = (file) => {
        if (file.name.endsWith('.csv')) {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    setPreviewData(results.data.slice(0, 5)); // Preview first 5
                },
                error: (err) => toast.error('Error parsing CSV: ' + err.message)
            });
        } else if (file.name.endsWith('.xlsx')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
                setPreviewData(jsonData.slice(0, 5));
            };
            reader.readAsArrayBuffer(file);
        } else {
            toast.error('Unsupported file format. Use CSV or XLSX.');
            setFile(null);
        }
    };

    const onSubmit = async () => {
        if (!file) return toast.error('Please select a file first');

        const formData = new FormData();
        formData.append('file', file);

        setImporting(true);
        try {
            const token = JSON.parse(localStorage.getItem('user'))?.token || localStorage.getItem('token'); // Fallback if token stored separately

            // Need to adjust how we access token depending on login response structure
            // Assuming headers logic inaxios config or manual
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            };

            await axios.post('http://localhost:5000/api/upload/projects', formData, config);
            toast.success('Projects imported successfully!');
            setFile(null);
            setPreviewData([]);
            reset();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Import failed');
        } finally {
            setImporting(false);
        }
    };

    return (
        <div className="space-y-6">
            <ToastContainer />
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <UploadCloud className="text-gov-green" /> {t('import.title')}
                </h2>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition-colors">
                    <input
                        type="file"
                        accept=".csv, .xlsx"
                        id="fileUpload"
                        className="hidden"
                        onChange={handleFileChange}
                    />
                    <label htmlFor="fileUpload" className="cursor-pointer flex flex-col items-center">
                        {file ? (
                            <>
                                <FileSpreadsheet className="w-12 h-12 text-green-600 mb-2" />
                                <p className="text-gray-700 font-medium">{file.name}</p>
                                <p className="text-gray-400 text-sm">{(file.size / 1024).toFixed(2)} KB</p>
                            </>
                        ) : (
                            <>
                                <UploadCloud className="w-12 h-12 text-gray-400 mb-2" />
                                <p className="text-gray-600 font-medium">{t('import.dragDrop')}</p>
                                <p className="text-gray-400 text-sm mt-1">{t('import.supportedFormats')}</p>
                            </>
                        )}
                    </label>
                </div>

                {file && (
                    <div className="mt-4 flex justify-end">
                        <button onClick={() => { setFile(null); setPreviewData([]); }} className="mr-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-md">{t('import.cancel')}</button>
                        <button
                            onClick={handleSubmit(onSubmit)}
                            disabled={importing}
                            className="px-6 py-2 bg-gov-green text-white rounded-md font-medium hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                        >
                            {importing ? t('import.importing') : t('import.startImport')}
                        </button>
                    </div>
                )}
            </div>

            {previewData.length > 0 && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="font-bold text-gray-700 mb-4">{t('import.preview')}</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-100 text-gray-600 uppercase">
                                <tr>
                                    {Object.keys(previewData[0]).map((head) => (
                                        <th key={head} className="px-4 py-2 border-b">{head}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {previewData.map((row, i) => (
                                    <tr key={i} className="border-b">
                                        {Object.values(row).map((val, j) => (
                                            <td key={j} className="px-4 py-2">{val}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3 text-blue-800 text-sm">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                    <p className="font-bold">{t('import.requiredColumns')}</p>
                    <p>projectName, amountSpent, date (YYYY-MM-DD), category</p>
                    <p className="mt-1">Optional: status, description</p>
                </div>
            </div>
        </div>
    );
};

export default ImportProjects;
