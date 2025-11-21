import { Routes, Route } from 'react-router-dom';
import PhotoGallery from './pages/PhotoGallery';

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<PhotoGallery />} />
        </Routes>
    );
}
