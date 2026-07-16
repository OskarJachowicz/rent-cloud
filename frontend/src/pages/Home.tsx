import Header from '../components/Header';
import Footer from '../components/Footer';
import DiscoverHome from '../features/properties/components/DiscoverHome';

export default function Home() {
    return (
        <div className="page-shell">
            <Header variant="app" />
            <DiscoverHome />
            <Footer />
        </div>
    );
}
