import './App.css';
import CadastroUsuario from "./components/CadastroUsuario";
import fundoEstudo from './assets/fundo-estudo.jpg'; // imagem de fundo

function App() {
  return (
    <div 
      className="app-background"
      style={{
        backgroundImage: `url(${fundoEstudo})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px'
      }}
    >
      <CadastroUsuario />
    </div>
  );
}

export default App;


