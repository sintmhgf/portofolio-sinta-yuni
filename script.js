document.addEventListener("DOMContentLoaded", async function () {
    async function muatFile(file, targetId) {
        const target = document.getElementById(targetId);
        if (!target) return;

        try {
            const response = await fetch(file);
            const html = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, "text/html");

            // Bersihkan header & script ganda jika ada
            const oldHeader = doc.getElementById("header-container");
            if (oldHeader) oldHeader.remove();
            doc.querySelectorAll("script").forEach(s => s.remove());

            target.innerHTML = doc.body.innerHTML;
        } catch (error) {
            console.error(`Gagal memuat ${file}:`, error);
        }
    }

    // 1. Muat header dan semua bagian ke index.html
    await muatFile("header.html", "header-container");
    await Promise.all([
        muatFile("home.html", "home"),
        muatFile("about.html", "about"),
        muatFile("porto.html", "porto"),
        muatFile("contact.html", "contact")
    ]);

    // 2. Jalankan logika klik, scroll-spy, efek shrink header, dan carousel portofolio
    aktifkanScrollSpy();
    aktifkanPortoCarousel();
});

function aktifkanScrollSpy() {
    const navLinks = document.querySelectorAll(".nav-link a");
    const sections = document.querySelectorAll(".page-section");
    const headerContainer = document.getElementById("header-container");
    const header = document.querySelector("header");

    function setActiveNav(id) {
        navLinks.forEach(link => {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${id}`) {
                link.classList.add("active");
            }
        });
    }

    // Efek header menyusut jadi kapsul saat halaman di-scroll
    window.addEventListener("scroll", () => {
        if (window.scrollY > 60) {
            if (headerContainer) headerContainer.classList.add("scrolled");
            if (header) header.classList.add("shrink");
        } else {
            if (headerContainer) headerContainer.classList.remove("scrolled");
            if (header) header.classList.remove("shrink");
        }
    });

    // 1. Klik menu nav -> scroll mulus ke tujuan
    navLinks.forEach(link => {
        link.addEventListener("click", function (e) {
            const href = this.getAttribute("href");
            if (href && href.startsWith("#")) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetSection = document.getElementById(targetId);

                if (targetSection) {
                    setActiveNav(targetId);
                    targetSection.scrollIntoView({ behavior: "smooth" });
                }
            }
        });
    });

    // 2. Observer untuk memindahkan menu aktif di navbar
    const navObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setActiveNav(entry.target.id);
                }
            });
        },
        {
            rootMargin: "-40% 0px -45% 0px",
            threshold: 0
        }
    );

    // 3. Observer khusus untuk animasi muncul per file saat masuk layar
    const animasiObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                
                }
            });
        },
        {
            threshold: 0.15 // Animasi mulai jalan saat 15% bagian file sudah terlihat di layar
        }
    );

    sections.forEach(section => {
        navObserver.observe(section);
        animasiObserver.observe(section);
    });
}

function aktifkanPortoCarousel() {
    // Data proyek (sesuaikan judul, kategori, deskripsi, dan link demo di sini)
    const portoData = [
        {
            title: "Self-Order Burgerku",
            desc: "Web self-order interaktif berdesain pastel untuk menyusun burger custom secara visual dalam satu klik.",
            link: "https://selforderburger.vercel.app/"
        },
        {
            title: "TokoKu E-Commerce Fashion",
            desc: "Website e-commerce dengan fitur pencarian produk, filter ukuran spesifik (Ld & Pb).",
            link: "https://belanja-baju-1gx5.vercel.app/"
        },
        {
            title: "Cartoon Village (KieArt)",
            desc: "Website profil kampung seni Cartoon Village di Desa Sidareja, Purbalingga yang memuat informasi kegiatan budaya dan pendaftaran workshop.",
            link: "https://kieart.netlify.app/"
        },
        {
            title: "Portofolio Pribadi",
            desc: "Portofolio digital bernuansa soft pink minimalis yang merangkum identitas, proyek pilihan, dan kontak dalam satu tampilan web responsif.",
            link: "https://portofolio-sinta-yuni.vercel.app"
        }
    ];

    const cards = document.querySelectorAll(".stack-card");
    const prevBtn = document.getElementById("prevPorto");
    const nextBtn = document.getElementById("nextPorto");
    const titleEl = document.getElementById("portoTitle");
    const categoryEl = document.getElementById("portoCategory");
    const descEl = document.getElementById("portoDesc");
    const demoBtn = document.getElementById("portoDemoBtn");
    const textWrapper = document.getElementById("stackTextContent");
    const indicatorsContainer = document.getElementById("stackIndicators");

    if (!cards.length) return;

    let currentIndex = 0;
    const total = cards.length;

    // Buat garis indikator sesuai jumlah proyek
    indicatorsContainer.innerHTML = "";
    portoData.forEach((_, idx) => {
        const line = document.createElement("div");
        line.classList.add("indicator-line");
        if (idx === 0) line.classList.add("active");
        line.addEventListener("click", () => {
            currentIndex = idx;
            updateCarousel();
        });
        indicatorsContainer.appendChild(line);
    });

    const indicatorLines = document.querySelectorAll(".indicator-line");

    function updateCarousel() {
        cards.forEach((card, i) => {
            card.className = "stack-card"; // Reset class

            // Hitung jarak posisi melingkar (circular)
            let diff = (i - currentIndex + total) % total;
            if (diff > total / 2) diff -= total;

            if (diff === 0) card.classList.add("active");
            else if (diff === -1) card.classList.add("prev-1");
            else if (diff === -2) card.classList.add("prev-2");
            else if (diff === 1) card.classList.add("next-1");
            else if (diff === 2) card.classList.add("next-2");
            else card.classList.add("hidden-card");
        });

        // Update indikator garis aktif
        indicatorLines.forEach((line, idx) => {
            line.classList.toggle("active", idx === currentIndex);
        });

        // Animasi pergantian teks di sisi kanan
        textWrapper.classList.add("fade-out");
        setTimeout(() => {
            const data = portoData[currentIndex];
            if (data) {
                titleEl.textContent = data.title;
                categoryEl.textContent = data.category;
                descEl.textContent = data.desc;
                demoBtn.onclick = () => window.open(data.link, "_blank");
            }
            textWrapper.classList.remove("fade-out");
        }, 180);
    }

    // Event tombol panah atas & bawah
    prevBtn.addEventListener("click", () => {
        prevBtn.classList.add("active");
        nextBtn.classList.remove("active");
        currentIndex = (currentIndex - 1 + total) % total;
        updateCarousel();
    });

    nextBtn.addEventListener("click", () => {
        nextBtn.classList.add("active");
        prevBtn.classList.remove("active");
        currentIndex = (currentIndex + 1) % total;
        updateCarousel();
    });

    // Klik langsung pada kartu di tumpukan atas/bawah
    cards.forEach((card, index) => {
        card.addEventListener("click", () => {
            if (index !== currentIndex) {
                currentIndex = index;
                updateCarousel();
            }
        });
    });

    // Inisialisasi tampilan awal
    updateCarousel();
}