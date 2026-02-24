const Loading = ({ message = 'Cargando...' }) => {
  return (
    <div className="loading">
      <div className="spinner"></div>
      <p className="mt-2">{message}</p>
    </div>
  );
};

export default Loading;
