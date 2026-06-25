import React, { useState, useEffect, useMemo } from 'react';
import { 
  AlertTriangle, 
  TrendingDown, 
  TrendingUp, 
  Save, 
  FileText, 
  LayoutDashboard,
  CheckCircle2,
  ShoppingCart,
  Scale,
  Info,
  AlertCircle,
  Database,
  Edit2,
  Check,
  X,
  ShieldAlert,
  ClipboardList,
  Flame,
  Download,
  Trash2,
  HardDrive,
  RefreshCw,
  Github
} from 'lucide-react';

// --- DATABASE MASTER DEFAULT ---
const INITIAL_ITEMS = [
  { 
    id: 'kecap', 
    name: 'Kecap Sawi (Manis)', 
    unit: 'Gram', 
    price: 18, packUnit: 'POUCH', cartonUnit: 'KARTON',
    yieldPerPack: 1500, packsPerCarton: 6, totalYield: 9000,    
    gacoanRecipe: 12, hompimpaRecipe: 0, suitRecipe: 0,
    icon: '🏺', desc: 'SOP 12g. Pastikan pouch diperas habis.' 
  },
  { 
    id: 'ayam_cincang', 
    name: 'Ayam Cincang', 
    unit: 'Gram', 
    price: 60, packUnit: 'PACK', cartonUnit: 'KARTON',
    yieldPerPack: 1000, packsPerCarton: 12, totalYield: 12000,   
    gacoanRecipe: 9, hompimpaRecipe: 9, suitRecipe: 9,
    icon: '🍗', desc: 'SOP 9g. Rentan bocor di sendok takar.' 
  },
  { 
    id: 'minyak_mie', 
    name: 'Minyak Mie', 
    unit: 'Gram', 
    price: 25, packUnit: 'JURIGEN', cartonUnit: 'JURIGEN',
    yieldPerPack: 16200, packsPerCarton: 1, totalYield: 16200,
    gacoanRecipe: 13.5, hompimpaRecipe: 13.5, suitRecipe: 13.5,
    icon: '🛢️', desc: 'SOP 13.5g. Awas under-portion (rasa hambar).' 
  },
  { 
    id: 'mie', 
    name: 'Mie Basah (Mentah)', 
    unit: 'Gram', 
    price: 15, packUnit: 'PACK', cartonUnit: 'KRESEK',
    yieldPerPack: 990, packsPerCarton: 10, totalYield: 9900,     
    gacoanRecipe: 82.5, hompimpaRecipe: 82.5, suitRecipe: 82.5,
    icon: '🍜', desc: 'SOP 82.5g. Cek mie lengket yang tak tercatat waste.' 
  },
  { 
    id: 'cabe_rawit', 
    name: 'Cabe Rawit Giling', 
    unit: 'Gram', 
    price: 80, packUnit: 'RESEP', cartonUnit: 'KG',
    yieldPerPack: 10000, packsPerCarton: 1, totalYield: 10000,
    gacoanRecipe: 6, hompimpaRecipe: 6, suitRecipe: 0,
    icon: '🌶️', desc: 'Dihitung dinamis per level pedas. L1=6g.' 
  },
  { 
    id: 'adonan_pangsit', 
    name: 'Adonan Pangsit', 
    unit: 'Gram', 
    price: 35, packUnit: 'PACK', cartonUnit: 'KARTON',
    yieldPerPack: 1500, packsPerCarton: 10, totalYield: 15000,   
    gacoanRecipe: 32, hompimpaRecipe: 32, suitRecipe: 32,
    pangsitPerPorsi: 2, gramPerPangsit: 16,  
    icon: '🥟', desc: 'SOP 16g per pcs (32g per porsi mie).' 
  },
  { 
    id: 'surai_naga', 
    name: 'Surai Naga', 
    unit: 'Gram', 
    price: 50, packUnit: 'PACK', cartonUnit: 'KRESEK',
    yieldPerPack: 2000, packsPerCarton: 5, totalYield: 10000,   
    gacoanRecipe: 0.26, hompimpaRecipe: 0.26, suitRecipe: 0.26,
    icon: '🐉', desc: 'SOP 0.26g per porsi mie.' 
  }
];

const LEVEL_GRAMASI = { 1: 6, 2: 12, 3: 18, 4: 24, 6: 36, 8: 48 };
const TOLERANCE_PERCENT = 2.0;

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // States
  const [itemsMaster, setItemsMaster] = useState(INITIAL_ITEMS);
  const [records, setRecords] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const [editingItemId, setEditingItemId] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  // Input Forms
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [salesGacoan, setSalesGacoan] = useState('');
  const [salesHompimpa, setSalesHompimpa] = useState('');
  const [salesSuit, setSalesSuit] = useState('');
  
  // Level input object to clean up code
  const [levels, setLevels] = useState({ l1: '', l2: '', l3: '', l4: '', l6: '', l8: '' });
  const [formData, setFormData] = useState({});
  const [simVol, setSimVol] = useState(3000);
  const [overPortionGrams, setOverPortionGrams] = useState(2);
  const [syncStatus, setSyncStatus] = useState('Sinkronisasi Aktif');

  // GitHub Integration States
  const [githubToken, setGithubToken] = useState('');
  const [githubRepo, setGithubRepo] = useState('');
  const [githubOwner, setGithubOwner] = useState('');
  const [githubBranch, setGithubBranch] = useState('main');
  const [githubPath, setGithubPath] = useState('gacoan-inventory-data.json');
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubMessage, setGithubMessage] = useState('');

  // Custom dialogs states for full professional UI (No alerts)
  const [alertState, setAlertState] = useState({ show: false, title: '', message: '', type: 'info' });
  const [confirmState, setConfirmState] = useState({ show: false, title: '', message: '', onConfirm: null });

  const showAlert = (title, message, type = 'info') => {
    setAlertState({ show: true, title, message, type });
  };

  const closeAlert = () => {
    setAlertState(prev => ({ ...prev, show: false }));
  };

  const triggerConfirm = (title, message, action) => {
    setConfirmState({ show: true, title, message, onConfirm: action });
  };

  const closeConfirm = () => {
    setConfirmState({ show: false, title: '', message: '', onConfirm: null });
  };

  // Checklist Investigasi Interaktif
  const [checklist, setChecklist] = useState([
    { id: 1, text: "Apakah semua barang masuk di GIS telah divalidasi silang dengan Surat Jalan fisik supplier?", checked: false },
    { id: 2, text: "Apakah sisa kecap manis di dalam pouch diperas habis (squeezing) sebelum dibuang?", checked: false },
    { id: 3, text: "Apakah timbangan digital dapur sudah dikalibrasi (di-tare) ke angka 0 sebelum menimbang adonan pangsit (SOP 16g)?", checked: false },
    { id: 4, text: "Apakah sendok takar bumbu cair (minyak mie) dan ayam cincang (9g) dalam kondisi prima (tidak penyok/retak)?", checked: false },
    { id: 5, text: "Apakah ada mie basah lengket atau pangsit pecah yang dibuang ke tong sampah tanpa tercatat di log Waste Harian?", checked: false },
    { id: 6, text: "Apakah PIC closing shift melakukan stock opname fisik secara rill, bukan sekadar 'tebak-tebakan visual'?", checked: false }
  ]);

  const toggleChecklist = (id) => {
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  // --- 1. SINKRONISASI LOAD DATA LOKAL ---
  useEffect(() => {
    try {
      const savedMaster = localStorage.getItem('gacoan_master_v3');
      const savedRecords = localStorage.getItem('gacoan_records_v3');
      
      // GitHub settings
      const savedGitToken = localStorage.getItem('gacoan_git_token');
      const savedGitRepo = localStorage.getItem('gacoan_git_repo');
      const savedGitOwner = localStorage.getItem('gacoan_git_owner');
      const savedGitBranch = localStorage.getItem('gacoan_git_branch');
      const savedGitPath = localStorage.getItem('gacoan_git_path');

      if (savedMaster) setItemsMaster(JSON.parse(savedMaster));
      if (savedGitToken) setGithubToken(savedGitToken);
      if (savedGitRepo) setGithubRepo(savedGitRepo);
      if (savedGitOwner) setGithubOwner(savedGitOwner);
      if (savedGitBranch) setGithubBranch(savedGitBranch);
      if (savedGitPath) setGithubPath(savedGitPath);

      if (savedRecords) {
        setRecords(JSON.parse(savedRecords));
      } else {
        // Data default awal
        setRecords([{
          date: new Date().toISOString().split('T')[0],
          sales: { gacoan: 1850, hompimpa: 1200, suit: 450 },
          levelSales: { l1: 850, l2: 600, l3: 500, l4: 450, l6: 350, l8: 300 }, 
          data: {
            kecap: { stokAwal: 45000, masuk: 18000, waste: 300, stokAkhirFisik: 34500 }, 
            ayam_cincang: { stokAwal: 50000, masuk: 24000, waste: 500, stokAkhirFisik: 40100 }, 
            minyak_mie: { stokAwal: 60000, masuk: 16200, waste: 200, stokAkhirFisik: 27500 }, 
            mie: { stokAwal: 380000, masuk: 120000, waste: 3000, stokAkhirFisik: 195000 },
            cabe_rawit: { stokAwal: 95000, masuk: 0, waste: 1000, stokAkhirFisik: 13400 },
            adonan_pangsit: { stokAwal: 140000, masuk: 30000, waste: 1500, stokAkhirFisik: 42000 }, 
            surai_naga: { stokAwal: 6000, masuk: 2000, waste: 50, stokAkhirFisik: 7000 }
          }
        }]);
      }
      setSyncStatus('Sinkronisasi Aktif');
      setIsLoaded(true);
    } catch (e) {
      console.error("Gagal memuat data lokal", e);
      setSyncStatus('Gagal Sinkronisasi');
    }
  }, []);

  // --- 2. SINKRONISASI SAVE DATA LOKAL ---
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('gacoan_master_v3', JSON.stringify(itemsMaster));
      localStorage.setItem('gacoan_records_v3', JSON.stringify(records));
      
      localStorage.setItem('gacoan_git_token', githubToken);
      localStorage.setItem('gacoan_git_repo', githubRepo);
      localStorage.setItem('gacoan_git_owner', githubOwner);
      localStorage.setItem('gacoan_git_branch', githubBranch);
      localStorage.setItem('gacoan_git_path', githubPath);

      setSyncStatus('Tersimpan di Perangkat');
      const timer = setTimeout(() => setSyncStatus('Sinkronisasi Aktif'), 2000);
      return () => clearTimeout(timer);
    }
  }, [itemsMaster, records, isLoaded, githubToken, githubRepo, githubOwner, githubBranch, githubPath]);

  // Form Initializer
  useEffect(() => {
    const initialForm = {};
    itemsMaster.forEach(item => {
      initialForm[item.id] = { stokAwal: '', masuk: '', waste: '', stokAkhirFisik: '' };
    });
    setFormData(initialForm);
    setSalesGacoan(''); setSalesHompimpa(''); setSalesSuit('');
    setLevels({ l1: '', l2: '', l3: '', l4: '', l6: '', l8: '' });
  }, [activeTab, itemsMaster]);

  const handleInputChange = (itemId, field, value) => {
    setFormData(prev => ({
      ...prev,
      [itemId]: { ...prev[itemId], [field]: value === '' ? '' : Number(value) }
    }));
  };

  // --- SAVE CLOSING HARIAN ---
  const handleSaveData = () => {
    const gacoanVal = Number(salesGacoan || 0); const hompimpaVal = Number(salesHompimpa || 0); const suitVal = Number(salesSuit || 0);
    const l1Val = Number(levels.l1 || 0); const l2Val = Number(levels.l2 || 0); const l3Val = Number(levels.l3 || 0);
    const l4Val = Number(levels.l4 || 0); const l6Val = Number(levels.l6 || 0); const l8Val = Number(levels.l8 || 0);

    if (gacoanVal === 0 && hompimpaVal === 0 && suitVal === 0) {
      showAlert("Peringatan", "Harap masukkan minimal salah satu data transaksi porsi POS kasir!", "warning");
      return;
    }

    let isFormValid = true;
    itemsMaster.forEach(item => {
      const row = formData[item.id];
      if (!row || row.stokAwal === '' || row.stokAkhirFisik === '') isFormValid = false;
    });

    if (!isFormValid) {
      showAlert("Peringatan", "Harap isi seluruh Stok Awal, Masuk, Waste, dan Hasil SO Fisik!", "warning");
      return;
    }

    const compiledData = {};
    itemsMaster.forEach(item => {
      compiledData[item.id] = {
        stokAwal: Number(formData[item.id].stokAwal || 0),
        masuk: Number(formData[item.id].masuk || 0),
        waste: Number(formData[item.id].waste || 0),
        stokAkhirFisik: Number(formData[item.id].stokAkhirFisik || 0),
      };
    });

    const newRecord = {
      date: formDate,
      sales: { gacoan: gacoanVal, hompimpa: hompimpaVal, suit: suitVal },
      levelSales: { l1: l1Val, l2: l2Val, l3: l3Val, l4: l4Val, l6: l6Val, l8: l8Val },
      data: compiledData
    };

    setRecords([newRecord, ...records]);
    showAlert("Sukses", "Data Closing Harian Tersimpan & Disinkronisasikan ke memori lokal!", "success");
    setActiveTab('dashboard');
  };

  // --- ACTIONS: GITHUB PUSH ---
  const handleGithubPush = async () => {
    if (!githubToken || !githubRepo || !githubOwner) {
      setGithubMessage("❌ Konfigurasi GitHub tidak lengkap! Isi Token, Owner, dan Repo.");
      return;
    }

    setGithubLoading(true);
    setGithubMessage("Mengontak GitHub API...");

    try {
      const url = `https://api.github.com/repos/${githubOwner}/${githubRepo}/contents/${githubPath}`;
      let currentSha = null;

      // Ambil file yang ada (jika sudah ada) untuk dapat hash SHA terbarunya
      try {
        const response = await fetch(url, {
          headers: {
            'Authorization': `token ${githubToken}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        });
        if (response.ok) {
          const fileData = await response.json();
          currentSha = fileData.sha;
        }
      } catch (err) {
        console.log("File belum ada, membuat file baru di GitHub.");
      }

      // Gabungkan data master resep dan transaksi records untuk di-backup
      const backupPayload = {
        masterResep: itemsMaster,
        riwayatLaporan: records,
        lastUpdated: new Date().toISOString()
      };

      const stringified = JSON.stringify(backupPayload, null, 2);
      // Encoding Base64 yang aman untuk utf-8
      const contentBase64 = btoa(unescape(encodeURIComponent(stringified)));

      const commitBody = {
        message: `Auto Backup Gacoan Inventory: ${new Date().toLocaleDateString()}`,
        content: contentBase64,
        branch: githubBranch
      };

      if (currentSha) {
        commitBody.sha = currentSha;
      }

      const putResponse = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `token ${githubToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github.v3+json'
        },
        body: JSON.stringify(commitBody)
      });

      if (putResponse.ok) {
        setGithubMessage("🎉 SINKRONISASI BERHASIL! Data Anda aman tercadangkan di GitHub.");
        showAlert("Sukses", "Data berhasil dicadangkan ke Cloud GitHub!", "success");
      } else {
        const errorDetail = await putResponse.json();
        setGithubMessage(`❌ Gagal Push: ${errorDetail.message}`);
        showAlert("Error", `Gagal Push: ${errorDetail.message}`, "error");
      }
    } catch (e) {
      setGithubMessage(`❌ Eror Sistem: ${e.message}`);
      showAlert("Error", `Error Sistem: ${e.message}`, "error");
    } finally {
      setGithubLoading(false);
    }
  };

  // --- ACTIONS: GITHUB PULL ---
  const handleGithubPull = async () => {
    if (!githubToken || !githubRepo || !githubOwner) {
      setGithubMessage("❌ Konfigurasi GitHub belum lengkap!");
      return;
    }

    triggerConfirm(
      "Konfirmasi Penarikan Data",
      "Menarik data dari GitHub akan menggantikan seluruh riwayat lokal saat ini. Lanjutkan?",
      async () => {
        setGithubLoading(true);
        setGithubMessage("Menarik data terbaru...");

        try {
          const url = `https://api.github.com/repos/${githubOwner}/${githubRepo}/contents/${githubPath}?ref=${githubBranch}`;
          const response = await fetch(url, {
            headers: {
              'Authorization': `token ${githubToken}`,
              'Accept': 'application/vnd.github.v3+json'
            }
          });

          if (response.ok) {
            const fileData = await response.json();
            const decodedContent = decodeURIComponent(escape(atob(fileData.content)));
            const backupData = JSON.parse(decodedContent);

            if (backupData.masterResep) setItemsMaster(backupData.masterResep);
            if (backupData.riwayatLaporan) setRecords(backupData.riwayatLaporan);

            setGithubMessage("📥 DATA BERHASIL DISINKRONKAN! Semua laporan & SOP resep berhasil diperbarui.");
            showAlert("Sukses", "Data berhasil diambil & disinkronkan ke perangkat Anda!", "success");
          } else {
            const errorDetail = await response.json();
            setGithubMessage(`❌ Gagal Pull: ${errorDetail.message}`);
            showAlert("Error", `Gagal Pull: ${errorDetail.message}`, "error");
          }
        } catch (e) {
          setGithubMessage(`❌ Eror Sistem: ${e.message}`);
          showAlert("Error", `Error Sistem: ${e.message}`, "error");
        } finally {
          setGithubLoading(false);
        }
      }
    );
  };

  // --- ACTION: EXPORT TO CSV (EXCEL) ---
  const handleExportCSV = () => {
    if (records.length === 0) {
      showAlert("Peringatan", "Belum ada data untuk diekspor.", "warning");
      return;
    }
    const latest = records[0];
    const analysis = calculateAnalysis(latest);
    
    let csvContent = "LAPORAN CLOSING DEVIASI GACOAN\n";
    csvContent += `Tanggal:,${latest.date}\n`;
    csvContent += `Porsi Gacoan:,${latest.sales.gacoan}\n`;
    csvContent += `Porsi Hompimpa:,${latest.sales.hompimpa}\n`;
    csvContent += `Porsi Suit:,${latest.sales.suit}\n\n`;
    csvContent += "ITEM,STOK AWAL (g),MASUK (g),WASTE (g),SO FISIK (g),TEORETIS SISTEM (g),AKTUAL PAKAI (g),DEVIASI (g),DEVIASI (%),KERUGIAN (Rp),STATUS\n";
    
    analysis.forEach(r => {
      csvContent += `${r.name},${r.stokAwal},${r.masuk},${r.waste},${r.stokAkhirFisik},${r.teoretis.toFixed(2)},${r.aktual.toFixed(2)},${r.deviasiQty.toFixed(2)},${r.deviasiPersen.toFixed(2)}%,${r.deviasiRp.toFixed(0)},${r.status === 'AMBAL' ? 'AMAN' : r.status}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_Gacoan_${latest.date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- ACTION: CLEAR ALL DATA ---
  const handleClearData = () => {
    triggerConfirm(
      "Hapus Semua Data",
      "AWAS! Apakah Anda yakin ingin menghapus semua riwayat laporan lokal? Tindakan ini tidak bisa dibatalkan.",
      () => {
        setRecords([]);
        localStorage.removeItem('gacoan_records_v3');
        showAlert("Terhapus", "Riwayat laporan berhasil dibersihkan dari penyimpanan lokal.", "success");
      }
    );
  };

  const handleStartEdit = (item) => { 
    setEditingItemId(item.id); 
    setEditFormData({ ...item }); 
  };

  const handleEditFormChange = (field, value) => {
    setEditFormData(prev => {
      const updated = { ...prev, [field]: value === '' ? '' : Number(value) };
      if (prev.id === 'adonan_pangsit' && (field === 'pangsitPerPorsi' || field === 'gramPerPangsit')) {
        const pcs = field === 'pangsitPerPorsi' ? Number(value) : prev.pangsitPerPorsi;
        const gr = field === 'gramPerPangsit' ? Number(value) : prev.gramPerPangsit;
        updated.gacoanRecipe = pcs * gr; updated.hompimpaRecipe = pcs * gr; updated.suitRecipe = pcs * gr;
      }
      if (field === 'yieldPerPack' || field === 'packsPerCarton') {
        const yieldP = field === 'yieldPerPack' ? Number(value) : prev.yieldPerPack;
        const packC = field === 'packsPerCarton' ? Number(value) : prev.packsPerCarton;
        updated.totalYield = yieldP * packC;
      }
      return updated;
    });
  };

  const handleSaveMaster = () => {
    setItemsMaster(prev => prev.map(item => item.id === editingItemId ? { ...editFormData } : item));
    setEditingItemId(null);
    showAlert("Sukses", "SOP Master Resep berhasil diupdate!", "success");
  };

  // --- CORE ENGINE ---
  const calculateAnalysis = (record) => {
    const { sales, levelSales, data } = record;
    return itemsMaster.map(item => {
      const itemData = data[item.id] || { stokAwal: 0, masuk: 0, waste: 0, stokAkhirFisik: 0 };
      const { stokAwal, masuk, waste, stokAkhirFisik } = itemData;

      let teoretis = 0;
      if (item.id === 'cabe_rawit' && levelSales) {
        teoretis = ((levelSales.l1 || 0) * LEVEL_GRAMASI[1]) + 
                   ((levelSales.l2 || 0) * LEVEL_GRAMASI[2]) + 
                   ((levelSales.l3 || 0) * LEVEL_GRAMASI[3]) + 
                   ((levelSales.l4 || 0) * LEVEL_GRAMASI[4]) + 
                   ((levelSales.l6 || 0) * LEVEL_GRAMASI[6]) + 
                   ((levelSales.l8 || 0) * LEVEL_GRAMASI[8]);
      } else {
        teoretis = (sales.gacoan * item.gacoanRecipe) + (sales.hompimpa * item.hompimpaRecipe) + (sales.suit * item.suitRecipe);
      }

      const aktual = stokAwal + masuk - waste - stokAkhirFisik;
      const stokAkhirSistem = stokAwal + masuk - waste - teoretis;
      const deviasiQty = stokAkhirFisik - stokAkhirSistem;
      const totalPenanganan = stokAwal + masuk;
      const deviasiPersen = totalPenanganan > 0 ? (deviasiQty / totalPenanganan) * 100 : 0;
      const deviasiRp = deviasiQty * item.price;

      let status = 'AMBAL';
      if (deviasiPersen < -TOLERANCE_PERCENT) status = 'LOSS_ALARM';
      else if (deviasiPersen > TOLERANCE_PERCENT) status = 'SURPLUS_ALARM';

      return { ...item, stokAwal, masuk, waste, stokAkhirFisik, teoretis, aktual, stokAkhirSistem, deviasiQty, deviasiPersen, deviasiRp, status };
    });
  };

  const currentAnalysis = useMemo(() => {
    if (records.length === 0) return [];
    return calculateAnalysis(records[0]);
  }, [records, itemsMaster]);

  const financialSummary = useMemo(() => {
    let totalLossRp = 0, totalSurplusRp = 0, totalItemsInvestigasi = 0;
    currentAnalysis.forEach(res => {
      if (res.deviasiRp < 0) totalLossRp += Math.abs(res.deviasiRp);
      else if (res.deviasiRp > 0) totalSurplusRp += res.deviasiRp;
      if (res.status !== 'AMBAL') totalItemsInvestigasi++;
    });
    return { totalLossRp, totalSurplusRp, totalItemsInvestigasi };
  }, [currentAnalysis]);

  const formatRupiah = (number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);

  const simLossYearly = useMemo(() => {
    const dailyLoss = simVol * overPortionGrams * 60; // Asumsi Ayam Cincang Rp 60/gram
    return {
      daily: dailyLoss,
      monthly: dailyLoss * 30,
      yearly: dailyLoss * 365
    };
  }, [simVol, overPortionGrams]);

  if (!isLoaded) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white font-sans">
      <div className="text-center space-y-4">
        <RefreshCw className="w-12 h-12 animate-spin text-rose-500 mx-auto" />
        <p className="font-extrabold tracking-widest text-sm uppercase">Menyinkronkan Basis Data Gacoan...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 font-sans pb-12 relative">
      
      {/* HEADER NAVBAR */}
      <header className="bg-slate-900 text-white sticky top-0 z-20 shadow-xl border-b-2 border-rose-600">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-rose-600 p-2 text-yellow-300 font-black text-xl rounded-xl shadow-inner">MG</div>
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-wider uppercase flex items-center gap-2">
                GACOAN LOSS CONTROL
                <span className="bg-emerald-500 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-1">
                  <HardDrive className="w-3 h-3" /> SECURE-SYNC
                </span>
              </h1>
              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${syncStatus === 'Sinkronisasi Aktif' ? 'bg-emerald-500 animate-pulse' : 'bg-yellow-500'}`}></span>
                {syncStatus}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 w-full md:w-auto justify-center">
            <button onClick={() => setActiveTab('dashboard')} className={`px-3 py-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 transition-all ${activeTab === 'dashboard' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}><LayoutDashboard className="w-3.5 h-3.5" /> Dashboard</button>
            <button onClick={() => setActiveTab('input')} className={`px-3 py-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 transition-all ${activeTab === 'input' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}><FileText className="w-3.5 h-3.5" /> Closing</button>
            <button onClick={() => setActiveTab('master')} className={`px-3 py-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 transition-all ${activeTab === 'master' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}><Database className="w-3.5 h-3.5" /> SOP Master</button>
            <button onClick={() => setActiveTab('simulator')} className={`px-3 py-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 transition-all ${activeTab === 'simulator' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}><Flame className="w-3.5 h-3.5" /> Simulator</button>
            <button onClick={() => setActiveTab('github')} className={`px-3 py-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 transition-all ${activeTab === 'github' ? 'bg-black text-white border border-rose-600' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}><Github className="w-3.5 h-3.5 text-rose-500" /> GitHub Sync</button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            
            {records.length > 0 ? (
              <div className="bg-slate-900 text-white p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <span className="bg-emerald-600 text-[10px] font-extrabold px-2 py-0.5 rounded tracking-wider uppercase">Data Tersimpan Aman</span>
                  <h3 className="text-sm sm:text-base font-bold mt-1">Tanggal Operasional: {records[0].date}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={handleExportCSV} className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 shadow-md">
                    <Download className="w-3.5 h-3.5" /> Export Excel
                  </button>
                  <button onClick={handleClearData} className="bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white px-3 py-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 transition-colors border border-slate-700 hover:border-red-600">
                    <Trash2 className="w-3.5 h-3.5" /> Hapus Data
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 p-6 rounded-xl border border-amber-200 text-center">
                <AlertCircle className="w-12 h-12 text-amber-400 mx-auto mb-2" />
                <p className="font-bold text-amber-800">Belum Ada Data Tersimpan</p>
                <p className="text-xs text-amber-600 mt-1 mb-4">Silakan masuk ke menu Closing Harian untuk input penjualan & SO hari ini.</p>
                <button onClick={() => setActiveTab('input')} className="bg-rose-600 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-md">Mulai Closing Harian</button>
              </div>
            )}

            {records.length > 0 && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white border-l-4 border-red-600 p-4 rounded-xl shadow-sm">
                    <p className="text-xs font-bold text-slate-500 uppercase">Kerugian Selisih (Loss)</p>
                    <h3 className="text-xl sm:text-2xl font-black text-red-600 mt-1">{formatRupiah(financialSummary.totalLossRp)}</h3>
                  </div>
                  <div className="bg-white border-l-4 border-amber-500 p-4 rounded-xl shadow-sm">
                    <p className="text-xs font-bold text-slate-500 uppercase">Nilai Surplus (Potensi Under-Portion)</p>
                    <h3 className="text-xl sm:text-2xl font-black text-amber-600 mt-1">{formatRupiah(financialSummary.totalSurplusRp)}</h3>
                  </div>
                  <div className="bg-white border-l-4 border-slate-700 p-4 rounded-xl shadow-sm">
                    <p className="text-xs font-bold text-slate-500 uppercase">Total Investigasi Lapangan</p>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-800 mt-1">{financialSummary.totalItemsInvestigasi} Item Deviasi</h3>
                  </div>
                </div>

                {}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-slate-800 p-4 text-white flex justify-between items-center">
                    <h4 className="font-bold flex items-center gap-2 text-sm">Tabel Validasi Silang Harian</h4>
                    <span className="bg-slate-700 text-[10px] px-2 py-0.5 rounded-full">Toleransi: ±{TOLERANCE_PERCENT}%</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase border-b">
                          <th className="p-3">Bahan Baku</th>
                          <th className="p-3 text-center">Target Resep (g)</th>
                          <th className="p-3 text-center">Aktual Fisik (g)</th>
                          <th className="p-3 text-center">Selisih Deviasi (g)</th>
                          <th className="p-3 text-right">Nilai Rupiah (Deviasi)</th>
                          <th className="p-3">SOP Yield Belanja</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {currentAnalysis.map(res => {
                          const isLoss = res.status === 'LOSS_ALARM';
                          const isSurplus = res.status === 'SURPLUS_ALARM';
                          const isNormal = res.status === 'AMBAL';
                          const cartonLoss = (Math.abs(res.deviasiQty) / res.totalYield).toFixed(2);
                          return (
                            <tr key={res.id} className="hover:bg-slate-50">
                              <td className="p-3 font-semibold text-slate-800 flex items-center gap-2">
                                <span className="text-lg">{res.icon}</span> <span>{res.name}</span>
                              </td>
                              <td className="p-3 text-center text-slate-600">{res.teoretis.toLocaleString('id-ID')}</td>
                              <td className="p-3 text-center font-bold text-slate-700">{res.aktual.toLocaleString('id-ID')}</td>
                              <td className={`p-3 text-center font-bold ${isLoss ? 'text-red-600' : isSurplus ? 'text-amber-600' : 'text-slate-700'}`}>
                                {res.deviasiQty > 0 ? '+' : ''}{res.deviasiQty.toLocaleString('id-ID')} ({res.deviasiPersen.toFixed(1)}%)
                              </td>
                              <td className={`p-3 text-right font-black ${isLoss ? 'text-red-600' : isSurplus ? 'text-amber-600' : 'text-slate-700'}`}>
                                {formatRupiah(res.deviasiRp)}
                              </td>
                              <td className="p-3">
                                {!isNormal ? (
                                  <div className="bg-rose-50 text-rose-800 text-[9px] font-bold px-2 py-1 rounded">Setara {cartonLoss} {res.cartonUnit}</div>
                                ) : (
                                  <div className="text-emerald-600 text-[10px] font-bold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Aman</div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
                    <h4 className="font-bold text-sm flex items-center gap-2"><ClipboardList className="text-rose-500" /> Checklist Investigasi Harian</h4>
                  </div>
                  <div className="p-5 space-y-3">
                    {checklist.map(item => (
                      <div 
                        key={item.id} 
                        onClick={() => toggleChecklist(item.id)}
                        className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center gap-3 ${
                          item.checked ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${item.checked ? 'bg-emerald-500 border-emerald-600 text-white' : 'bg-white border-slate-300'}`}>
                          {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <span className="text-xs sm:text-sm font-medium">{item.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: INPUT TRANSAKSI HARIAN */}
        {}
        {activeTab === 'input' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-rose-50">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2"><FileText className="text-rose-600" /> Form Closing Harian</h3>
              <p className="text-[10px] text-slate-500 mt-1 font-semibold text-rose-700">Pastikan data diinput berdasarkan pencatatan riyal oleh asisten manager shift.</p>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-700 text-xs border-b pb-2 mb-4">Langkah 1: Penjualan POS Kasir</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div><label className="block text-[9px] font-bold mb-1 uppercase text-slate-600">Tanggal Operasional</label><input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} className="w-full p-2 border rounded-lg text-xs" /></div>
                  <div><label className="block text-[9px] font-bold text-rose-700 mb-1 uppercase">Mie Gacoan (Manis)</label><input type="number" value={salesGacoan} onChange={(e) => setSalesGacoan(e.target.value)} className="w-full p-2 border rounded-lg text-xs" placeholder="Porsi" /></div>
                  <div><label className="block text-[9px] font-bold mb-1 uppercase text-slate-600">Mie Hompimpa (Asin)</label><input type="number" value={salesHompimpa} onChange={(e) => setSalesHompimpa(e.target.value)} className="w-full p-2 border rounded-lg text-xs" placeholder="Porsi" /></div>
                  <div><label className="block text-[9px] font-bold mb-1 uppercase text-slate-600">Mie Suit (Original)</label><input type="number" value={salesSuit} onChange={(e) => setSalesSuit(e.target.value)} className="w-full p-2 border rounded-lg text-xs" placeholder="Porsi" /></div>
                </div>
              </div>

              <div className="bg-orange-50 p-4 rounded-xl border border-orange-200">
                <h4 className="font-bold text-orange-900 text-xs border-b border-orange-200 pb-2 mb-4">Rincian Cabe Rawit (Level Pedas Terjual)</h4>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[1, 2, 3, 4, 6, 8].map(l => (
                    <div key={l}>
                      <label className="block text-[9px] font-bold text-orange-800 mb-1">Level {l} ({LEVEL_GRAMASI[l]}g)</label>
                      <input 
                        type="number" 
                        value={levels[`l${l}`] || ''} 
                        onChange={(e) => {
                          const val = e.target.value;
                          setLevels(prev => ({ ...prev, [`l${l}`]: val }));
                        }} 
                        className="w-full p-1.5 border border-orange-300 rounded-lg text-xs text-slate-800" 
                        placeholder="Porsi" 
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-700 text-xs border-b pb-2 mb-4">Langkah 2: SO Dapur (Satuan Gram)</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-100 text-slate-600 text-[9px] font-bold uppercase">
                        <th className="p-2">Item</th>
                        <th className="p-2 text-center">Stok Awal</th>
                        <th className="p-2 text-center">Masuk</th>
                        <th className="p-2 text-center">Waste</th>
                        <th className="p-2 text-center bg-rose-50 text-rose-800">SO Akhir Fisik</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs">
                      {itemsMaster.map(item => (
                        <tr key={item.id} className="border-b">
                          <td className="p-2 font-semibold flex items-center gap-1"><span className="text-base">{item.icon}</span> {item.name}</td>
                          <td className="p-2"><input type="number" value={formData[item.id]?.stokAwal || ''} onChange={(e) => handleInputChange(item.id, 'stokAwal', e.target.value)} className="w-20 p-1.5 border rounded text-center text-slate-800" placeholder="0" /></td>
                          <td className="p-2"><input type="number" value={formData[item.id]?.masuk || ''} onChange={(e) => handleInputChange(item.id, 'masuk', e.target.value)} className="w-20 p-1.5 border rounded text-center text-slate-800" placeholder="0" /></td>
                          <td className="p-2"><input type="number" value={formData[item.id]?.waste || ''} onChange={(e) => handleInputChange(item.id, 'waste', e.target.value)} className="w-20 p-1.5 border rounded text-center text-slate-800" placeholder="0" /></td>
                          <td className="p-2 bg-rose-50"><input type="number" value={formData[item.id]?.stokAkhirFisik || ''} onChange={(e) => handleInputChange(item.id, 'stokAkhirFisik', e.target.value)} className="w-24 p-1.5 border-rose-300 rounded text-center font-bold text-rose-900" placeholder="0" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button onClick={handleSaveData} className="bg-rose-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md hover:bg-rose-700 transition">
                  <Save className="w-4 h-4" /> Simpan & Sinkronisasi Lokal
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DATABASE MASTER */}
        {}
        {activeTab === 'master' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b bg-slate-900 text-white"><h3 className="font-bold text-sm">Database SOP & Yield Belanja</h3></div>
            <div className="p-6 space-y-4">
              {itemsMaster.map(item => {
                const isEditing = editingItemId === item.id;
                return (
                  <div key={item.id} className={`p-4 border rounded-xl ${isEditing ? 'border-yellow-500 bg-yellow-50/10' : 'bg-slate-50'}`}>
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-2"><span className="text-xl">{item.icon}</span><h4 className="font-bold text-sm">{item.name}</h4></div>
                      {!isEditing ? <button onClick={() => handleStartEdit(item)} className="bg-slate-200 hover:bg-slate-300 text-xs px-2.5 py-1.5 rounded font-bold transition">Edit</button> : <div className="flex gap-2"><button onClick={handleSaveMaster} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-2.5 py-1.5 rounded font-bold transition">Simpan</button><button onClick={() => setEditingItemId(null)} className="bg-slate-300 hover:bg-slate-400 text-xs px-2.5 py-1.5 rounded font-bold transition">Batal</button></div>}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                      <div><label className="block text-[9px] font-bold text-slate-500 uppercase">Yield/Pack</label><input type="number" disabled={!isEditing} value={isEditing ? editFormData.yieldPerPack : item.yieldPerPack} onChange={(e) => handleEditFormChange('yieldPerPack', e.target.value)} className="w-full p-1.5 border rounded disabled:bg-slate-100 text-slate-800" /></div>
                      <div><label className="block text-[9px] font-bold text-slate-500 uppercase">Pack/Karton</label><input type="number" disabled={!isEditing} value={isEditing ? editFormData.packsPerCarton : item.packsPerCarton} onChange={(e) => handleEditFormChange('packsPerCarton', e.target.value)} className="w-full p-1.5 border rounded disabled:bg-slate-100 text-slate-800" /></div>
                      {item.id === 'adonan_pangsit' ? (
                        <><div className="col-span-2"><label className="block text-[9px] font-bold text-rose-600 uppercase">SOP Pangsit (g/pcs)</label><input type="number" disabled={!isEditing} value={isEditing ? editFormData.gramPerPangsit : item.gramPerPangsit} onChange={(e) => handleEditFormChange('gramPerPangsit', e.target.value)} className="w-full p-1.5 border border-rose-300 rounded disabled:bg-rose-50 text-slate-800" /></div></>
                      ) : item.id === 'cabe_rawit' ? (<div className="col-span-2 text-[10px] bg-amber-50 p-1.5 rounded text-amber-800 flex items-center font-semibold">Set level pedas dinamis (L1 = 6g)</div>) : (
                        <><div><label className="block text-[9px] font-bold text-rose-600 uppercase">SOP Gacoan (g)</label><input type="number" step="0.01" disabled={!isEditing} value={isEditing ? editFormData.gacoanRecipe : item.gacoanRecipe} onChange={(e) => handleEditFormChange('gacoanRecipe', e.target.value)} className="w-full p-1.5 border border-rose-300 rounded disabled:bg-rose-50 text-slate-800" /></div><div><label className="block text-[9px] font-bold text-rose-600 uppercase">SOP Hompimpa (g)</label><input type="number" step="0.01" disabled={!isEditing} value={isEditing ? editFormData.hompimpaRecipe : item.hompimpaRecipe} onChange={(e) => handleEditFormChange('hompimpaRecipe', e.target.value)} className="w-full p-1.5 border border-rose-300 rounded disabled:bg-rose-50 text-slate-800" /></div></>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: SIMULATOR */}
        {}
        {activeTab === 'simulator' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b bg-slate-900 text-white"><h3 className="font-bold text-sm">Simulator Kehilangan Biaya Dapur</h3></div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-50 p-6 rounded-xl space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2">Volume Penjualan Toko / Hari (Porsi):</label>
                  <input type="range" min="1000" max="5000" step="100" value={simVol} onChange={(e) => setSimVol(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
                  <div className="flex justify-between text-xs font-bold text-slate-700 mt-1"><span>1k Porsi</span><span className="text-rose-600 font-extrabold">{simVol.toLocaleString()} Porsi</span><span>5k Porsi</span></div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2">Kelebihan Takaran per Porsi (Gram):</label>
                  <input type="range" min="0.5" max="5" step="0.5" value={overPortionGrams} onChange={(e) => setOverPortionGrams(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
                  <div className="flex justify-between text-xs font-bold text-slate-700 mt-1"><span>0.5g</span><span className="text-rose-600 font-extrabold">+{overPortionGrams}g / Porsi</span><span>5g</span></div>
                </div>
              </div>
              <div className="bg-rose-50 border border-rose-200 p-6 rounded-xl flex flex-col justify-between">
                <div>
                  <span className="bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">Dampak Kerugian Kumulatif</span>
                  <h4 className="font-bold text-rose-950 text-sm mt-2">Dihitung berdasarkan harga Ayam Cincang (Rp 60/gram):</h4>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-rose-200 text-center">
                  <div><p className="text-[9px] font-bold text-rose-800">Harian</p><h5 className="text-xs sm:text-sm font-black text-rose-700 mt-1">{formatRupiah(simLossYearly.daily)}</h5></div>
                  <div><p className="text-[9px] font-bold text-rose-800">Bulanan</p><h5 className="text-xs sm:text-sm font-black text-rose-700 mt-1">{formatRupiah(simLossYearly.monthly)}</h5></div>
                  <div><p className="text-[10px] sm:text-sm font-black text-rose-950 mt-1">{formatRupiah(simLossYearly.yearly)}</p></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: GITHUB INTEGRATION TAB */}
        {}
        {activeTab === 'github' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in">
            <div className="p-5 border-b border-slate-200 bg-black text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Github className="w-6 h-6 text-rose-500 animate-pulse" />
                <div>
                  <h3 className="font-bold text-sm sm:text-base">GitHub Real-Time Cloud Sync</h3>
                  <p className="text-[10px] text-slate-400">Sinkronisasikan & cadangkan seluruh data audit ke repositori Git Anda.</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Form Input Setup GitHub */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <h4 className="font-bold text-xs text-slate-700 uppercase border-b pb-1.5 flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-rose-600" />
                    Koneksi GitHub API
                  </h4>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">GitHub Personal Access Token (PAT)</label>
                    <input 
                      type="password" 
                      placeholder="ghp_xxxxxxxxxxxxxxxxxxxx" 
                      value={githubToken} 
                      onChange={(e) => setGithubToken(e.target.value)}
                      className="w-full p-2.5 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-rose-500 text-slate-800"
                    />
                    <span className="text-[9px] text-slate-400">Token harus memiliki izin skope `repo` agar bisa push/pull data.</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Username / Owner Git</label>
                      <input 
                        type="text" 
                        placeholder="Contoh: manager-gacoan" 
                        value={githubOwner} 
                        onChange={(e) => setGithubOwner(e.target.value)}
                        className="w-full p-2.5 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-rose-500 text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Nama Repository</label>
                      <input 
                        type="text" 
                        placeholder="Contoh: gacoan-inventory" 
                        value={githubRepo} 
                        onChange={(e) => setGithubRepo(e.target.value)}
                        className="w-full p-2.5 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-rose-500 text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Branch</label>
                      <input 
                        type="text" 
                        value={githubBranch} 
                        onChange={(e) => setGithubBranch(e.target.value)}
                        className="w-full p-2.5 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-rose-500 text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Path File (JSON)</label>
                      <input 
                        type="text" 
                        value={githubPath} 
                        onChange={(e) => setGithubPath(e.target.value)}
                        className="w-full p-2.5 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-rose-500 text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Tombol Push & Pull */}
                  <div className="flex gap-2 pt-2 border-t border-slate-100">
                    <button 
                      onClick={handleGithubPush}
                      disabled={githubLoading}
                      className="flex-1 bg-black hover:bg-slate-900 text-white font-bold p-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow active:scale-95 transition disabled:opacity-50"
                    >
                      <TrendingUp className="w-4 h-4 text-yellow-400" />
                      Push to GitHub (Backup)
                    </button>
                    <button 
                      onClick={handleGithubPull}
                      disabled={githubLoading}
                      className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold p-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow active:scale-95 transition disabled:opacity-50"
                    >
                      <TrendingDown className="w-4 h-4 text-white" />
                      Pull from GitHub (Restore)
                    </button>
                  </div>

                  {githubMessage && (
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-bold text-yellow-400 font-mono">
                      {githubMessage}
                    </div>
                  )}

                </div>

                {/* Petunjuk Setup GitHub */}
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-xs space-y-3 text-slate-700">
                  <h5 className="font-extrabold text-slate-800 uppercase flex items-center gap-1">
                    <Info className="w-4 h-4 text-rose-600" />
                    Cara Membuat Repositori GitHub untuk Backup:
                  </h5>
                  <ol className="list-decimal list-inside space-y-2 leading-relaxed">
                    <li>Buat akun di <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline font-bold">github.com</a> jika belum punya.</li>
                    <li>Buat repository baru, misalnya beri nama <code className="bg-slate-200 px-1 rounded text-rose-600">gacoan-inventory</code> (buat secara Private agar token & data penjualan aman).</li>
                    <li>
                      Pergi ke akun GitHub Anda: 
                      <p className="text-[10px] bg-slate-200 p-1.5 rounded font-mono mt-1 text-slate-600">Settings &gt; Developer settings &gt; Personal Access Tokens &gt; Tokens (classic)</p>
                    </li>
                    <li>Klik <strong>Generate new token (classic)</strong>, beri nama, aktifkan centang pada skope <strong className="text-rose-600">repo</strong>, lalu klik generate.</li>
                    <li>Salin token yang didapat (diawali dengan <code className="bg-slate-200 px-1 rounded">ghp_...</code>) lalu tempelkan di form sebelah kiri.</li>
                    <li>Data Anda sekarang siap disimpan aman di server global GitHub!</li>
                  </ol>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      <footer className="text-center text-[10px] text-slate-400 mt-6">
        <p>© 2026 Mie Gacoan - Resto 1242.NJKDIP. Sinkronisasi Data Aman.</p>
      </footer>

      {}
      {/* PROFESSIONAL CUSTOM DIALOG MODAL (Alert replacement) */}
      {alertState.show && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full rounded-2xl shadow-2xl border border-slate-100 overflow-hidden transform scale-100 transition-all">
            <div className={`p-4 text-white flex items-center gap-2 font-bold ${alertState.type === 'success' ? 'bg-emerald-600' : alertState.type === 'error' ? 'bg-rose-600' : alertState.type === 'warning' ? 'bg-amber-500' : 'bg-slate-900'}`}>
              <AlertCircle className="w-5 h-5" />
              <span>{alertState.title}</span>
            </div>
            <div className="p-5 text-sm text-slate-600 leading-relaxed font-semibold">
              {alertState.message}
            </div>
            <div className="p-3 bg-slate-50 border-t flex justify-end">
              <button onClick={closeAlert} className="bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-slate-800 transition">
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROFESSIONAL CUSTOM CONFIRM MODAL (Confirm replacement) */}
      {confirmState.show && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="p-4 bg-rose-600 text-white flex items-center gap-2 font-bold">
              <AlertTriangle className="w-5 h-5" />
              <span>{confirmState.title}</span>
            </div>
            <div className="p-5 text-sm text-slate-600 leading-relaxed font-medium">
              {confirmState.message}
            </div>
            <div className="p-3 bg-slate-50 border-t flex justify-end gap-2">
              <button onClick={closeConfirm} className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-4 py-2 rounded-lg transition">
                Batal
              </button>
              <button 
                onClick={() => {
                  confirmState.onConfirm();
                  closeConfirm();
                }} 
                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition"
              >
                Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}