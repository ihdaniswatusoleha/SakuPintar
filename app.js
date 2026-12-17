/* ==========================================================================
   SakuPintar — app.js (Halaman Transaksi — Simpan, Edit, Hapus, Filter)
   ========================================================================== */

const STORAGE_KEY = 'sakupintar_transaksi_v6';

function dataAwal() {
  return [
    { id: 1, type: 'income',  amount: 2000000, category: 'Uang Bulanan',     desc: 'Transfer uang bulanan',     date: '2026-12-10' },
    { id: 2, type: 'expense', amount: 250000,  category: 'Makanan',          desc: 'Makan & kantin kampus',     date: '2026-12-11' },
    { id: 3, type: 'expense', amount: 150000,  category: 'Transportasi',     desc: 'Bensin motor & parkir',     date: '2026-12-12' },
    { id: 4, type: 'expense', amount: 200000,  category: 'Kebutuhan Kuliah', desc: 'Fotokopi & print tugas',    date: '2026-12-12' }
  ];
}

function muatData() {
  const tersimpan = localStorage.getItem(STORAGE_KEY);
  if (tersimpan) return JSON.parse(tersimpan);
  const awal = dataAwal();
  simpanData(awal);
  return awal;
}

function simpanData(daftar) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(daftar));
}

function formatRp(angka) {
  const n = Math.round(Number(angka) || 0);
  return (n < 0 ? '-' : '') + 'Rp' + Math.abs(n).toLocaleString('id-ID');
}

function amanHtml(teks) {
  return String(teks).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function ikonKategori(kategori) {
  switch (kategori) {
    case 'Makanan':
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>';
    case 'Transportasi':
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>';
    case 'Kebutuhan Kuliah':
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>';
    case 'Uang Bulanan':
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>';
    default:
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>';
  }
}

let daftarTransaksi = muatData();
let idSedangDiedit = null;
let timerToast = null;

function tampilkanToast(pesan, aksiUrungkan = null) {
  const root = document.getElementById('toast-root');
  if (timerToast) clearTimeout(timerToast);

  root.innerHTML = `
    <div class="toast" role="status">
      <div class="toast-body">
        <span>${amanHtml(pesan)}</span>
        ${aksiUrungkan ? '<button type="button" class="toast-undo" id="btn-undo">Urungkan</button>' : ''}
      </div>
    </div>
  `;

  if (aksiUrungkan) {
    document.getElementById('btn-undo').addEventListener('click', () => {
      clearTimeout(timerToast);
      root.innerHTML = '';
      aksiUrungkan();
    });
  }

  timerToast = setTimeout(() => { root.innerHTML = ''; }, 6000);
}

function renderTransaksi() {
  const kataKunci = document.getElementById('filter-search').value.trim().toLowerCase();
  const filterJenis = document.getElementById('filter-type').value;
  const filterKat = document.getElementById('filter-cat').value;

  const hasil = daftarTransaksi.filter(tx => {
    if (filterJenis !== 'all' && tx.type !== filterJenis) return false;
    if (filterKat !== 'all' && tx.category !== filterKat) return false;
    if (kataKunci) {
      const gabungan = `${tx.desc} ${tx.category} ${tx.amount} ${tx.date}`.toLowerCase();
      return gabungan.includes(kataKunci);
    }
    return true;
  });

  const pemasukan = hasil.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const pengeluaran = hasil.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  document.getElementById('sum-income').textContent = formatRp(pemasukan);
  document.getElementById('sum-expense').textContent = formatRp(pengeluaran);
  document.getElementById('sum-balance').textContent = formatRp(pemasukan - pengeluaran);
  document.getElementById('tx-count').textContent = hasil.length;

  const wadah = document.getElementById('tx-list');
  if (hasil.length === 0) {
    wadah.innerHTML = `
      <div class="empty-box">
        <h3>Belum ada transaksi ditemukan</h3>
        <p class="muted">Catat transaksi baru melalui formulir di atas.</p>
      </div>
    `;
    return;
  }

  wadah.innerHTML = hasil.map(tx => {
    const masuk = tx.type === 'income';
    return `
      <article class="list-row">
        <div class="list-main">
          <span class="icon-box ${masuk ? 'is-in' : 'is-out'}">
            <span class="icon">${ikonKategori(tx.category)}</span>
          </span>
          <div>
            <div class="title-with-badge">
              <strong>${amanHtml(tx.desc)}</strong>
              <span class="badge ${masuk ? 'badge-leaf' : 'badge-coral'}">${masuk ? 'Pemasukan' : 'Pengeluaran'}</span>
            </div>
            <div class="hint">${amanHtml(tx.category)}</div>
          </div>
        </div>
        <div class="btn-row">
          <div class="tx-right">
            <span class="mono ${masuk ? 'txt-leaf' : 'txt-coral'}">${masuk ? '+' : '-'}${formatRp(tx.amount)}</span>
            <span class="hint">${amanHtml(tx.date)}</span>
          </div>
          <button type="button" class="btn btn-soft btn-sm" onclick="mulaiEdit(${tx.id})">Edit</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="hapusTransaksi(${tx.id})">Hapus</button>
        </div>
      </article>
    `;
  }).join('');
}

function resetForm() {
  idSedangDiedit = null;
  document.getElementById('tx-form').reset();
  document.getElementById('input-date').value = new Date().toISOString().slice(0, 10);
  document.getElementById('form-heading').textContent = 'Catat transaksi baru';
  document.getElementById('btn-submit-tx').innerHTML = '<span class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></span> Simpan transaksi';
  document.getElementById('btn-cancel-edit').hidden = true;
  document.getElementById('form-error').hidden = true;
}

window.mulaiEdit = function (id) {
  const tx = daftarTransaksi.find(t => t.id === id);
  if (!tx) return;

  idSedangDiedit = id;
  document.getElementById('input-type').value = tx.type;
  document.getElementById('input-amount').value = tx.amount;
  document.getElementById('input-category').value = tx.category;
  document.getElementById('input-desc').value = tx.desc;
  document.getElementById('input-date').value = tx.date;

  document.getElementById('form-heading').textContent = 'Edit transaksi';
  document.getElementById('btn-submit-tx').textContent = 'Simpan perubahan';
  document.getElementById('btn-cancel-edit').hidden = false;
  document.getElementById('input-amount').focus();
};

window.hapusTransaksi = function (id) {
  const backup = [...daftarTransaksi];
  daftarTransaksi = daftarTransaksi.filter(t => t.id !== id);
  simpanData(daftarTransaksi);
  renderTransaksi();

  tampilkanToast('Transaksi dihapus.', () => {
    daftarTransaksi = backup;
    simpanData(daftarTransaksi);
    renderTransaksi();
    tampilkanToast('Penghapusan dibatalkan.');
  });
};

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('input-date').value = new Date().toISOString().slice(0, 10);

  document.getElementById('tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('input-type').value;
    const amount = Math.round(Number(document.getElementById('input-amount').value) || 0);
    const category = document.getElementById('input-category').value;
    const desc = document.getElementById('input-desc').value.trim();
    const date = document.getElementById('input-date').value;
    const errBox = document.getElementById('form-error');

    if (amount <= 0 || !desc || !date) {
      errBox.textContent = 'Isi nominal lebih dari Rp0, catatan singkat, dan tanggal terlebih dahulu.';
      errBox.hidden = false;
      return;
    }

    const backup = [...daftarTransaksi];
    if (idSedangDiedit !== null) {
      daftarTransaksi = daftarTransaksi.map(t =>
        t.id === idSedangDiedit ? { id: idSedangDiedit, type, amount, category, desc, date } : t
      );
      tampilkanToast('Transaksi berhasil diperbarui.');
    } else {
      daftarTransaksi.unshift({ id: Date.now(), type, amount, category, desc, date });
      tampilkanToast(`Transaksi ${formatRp(amount)} berhasil disimpan.`, () => {
        daftarTransaksi = backup;
        simpanData(daftarTransaksi);
        renderTransaksi();
      });
    }

    simpanData(daftarTransaksi);
    resetForm();
    renderTransaksi();
  });

  document.getElementById('btn-cancel-edit').addEventListener('click', resetForm);
  document.getElementById('filter-search').addEventListener('input', renderTransaksi);
  document.getElementById('filter-type').addEventListener('change', renderTransaksi);
  document.getElementById('filter-cat').addEventListener('change', renderTransaksi);

  renderTransaksi();
});
