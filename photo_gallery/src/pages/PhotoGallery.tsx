import React, { useState, useRef, useEffect } from "react";
import "../styles/gallery.css";

interface Poza {
    id: string;
    name: string;
    data: string;
}

export default function PhotoGallery() {
    const [poze, setPoze] = useState<Poza[]>([]);
    const [pozaSelectata, setPozaSelectata] = useState<Poza | null>(null);
    const [filtre, setFiltre] = useState({ albNegru: 0, sepia: 0, luminozitate: 100 });
    const fileInputRef = useRef<HTMLInputElement>(null);
    const STORAGE_KEY = "galerieSimpla";

    useEffect(() => {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setPoze(JSON.parse(raw));
    }, []);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(poze));
    }, [poze]);

    const incarcaPoze = (fisiere: FileList | null) => {
        if (!fisiere) return;
        Array.from(fisiere).forEach((fisier) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                if (!e.target?.result) return;
                const noua: Poza = {
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
                    name: fisier.name,
                    data: e.target.result as string,
                };
                setPoze((v) => [...v, noua]);
            };
            reader.readAsDataURL(fisier);
        });
    };

    const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        incarcaPoze(e.target.files);
        if (e.target) e.target.value = "";
    };

    const filtreCss = () => {
        const g = filtre.albNegru / 100;
        const s = filtre.sepia / 100;
        const b = filtre.luminozitate / 100;
        return `grayscale(${g}) sepia(${s}) brightness(${b})`;
    };

    const stergePoza = (id: string) => {
        setPoze((v) => v.filter((p) => p.id !== id));
        if (pozaSelectata?.id === id) setPozaSelectata(null);
    };

    const descarcaPoza = (p: Poza) => {
        const a = document.createElement("a");
        a.href = p.data;
        a.download = p.name;
        a.click();
    };

    const salveazaEditeaza = () => {
        if (!pozaSelectata) return;

        setPoze((lista) =>
            lista.map((p) =>
                p.id === pozaSelectata.id ? { ...p, data: pozaSelectata.data } : p
            )
        );

        setPozaSelectata(null);
    };


    return (
        <div className="galerie-container">
            <h1 className="galerie-titlu">Galerie Foto</h1>

            <input ref={fileInputRef} type="file" multiple className="ascuns" onChange={onFileInputChange} />
            <div className="butoane">
                <button className="buton" onClick={() => fileInputRef.current?.click()}>Încarcă poze</button>
                <button className="buton" onClick={() => { setPoze([]); localStorage.removeItem(STORAGE_KEY); }}>Șterge tot</button>
            </div>

            {poze.length === 0 ? (
                <p className="text-center-gray">Nu ai încărcat poze. Apasă "Încarcă poze".</p>
            ) : (
                <div className="galerie-grid">
                    {poze.map((p) => (
                        <div key={p.id} className="galerie-item">
                            <img src={p.data} alt={p.name} onClick={() => setPozaSelectata(p)} />
                            <small>{p.name}</small>
                            <div className="flex flex-gap">
                                <button className="buton" onClick={() => stergePoza(p.id)}>Șterge</button>
                                <button className="buton" onClick={() => descarcaPoza(p)}>Descarcă</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {pozaSelectata && (
                <div className="modal">
                    <div className="modal-content flex">
                        <div className="modal-preview flex-1">
                            <img src={pozaSelectata.data} alt="preview" style={{ filter: filtreCss() }} />
                        </div>
                        <aside className="modal-controls">
                            <label>
                                Alb-Negru: {filtre.albNegru}%
                                <input type="range" min="0" max="100" value={filtre.albNegru} onChange={(e) => setFiltre(f => ({ ...f, albNegru: Number(e.target.value) }))} />
                            </label>
                            <label>
                                Sepia: {filtre.sepia}%
                                <input type="range" min="0" max="100" value={filtre.sepia} onChange={(e) => setFiltre(f => ({ ...f, sepia: Number(e.target.value) }))} />
                            </label>
                            <label>
                                Luminozitate: {filtre.luminozitate}%
                                <input type="range" min="20" max="200" value={filtre.luminozitate} onChange={(e) => setFiltre(f => ({ ...f, luminozitate: Number(e.target.value) }))} />
                            </label>
                            <div className="flex flex-gap">
                                <button className="buton" onClick={() => setFiltre({ albNegru: 0, sepia: 0, luminozitate: 100 })}>Reset filtre</button>
                                <button className="buton" onClick={() => setFiltre({ albNegru: 100, sepia: 0, luminozitate: 100 })}>Alb-Negru</button>
                            </div>

                            <div className="flex flex-gap" style={{ marginTop: '12px' }}>
                                <button className="buton" onClick={salveazaEditeaza}>Salvează</button>
                                <button className="buton" onClick={() => setPozaSelectata(null)}>Închide</button>
                            </div>
                        </aside>
                    </div>
                </div>
            )}

        </div>
    );
}
