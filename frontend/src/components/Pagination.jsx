const Pagination = ({ 
  currentPage, 
  totalPages, 
  onPageChange,
  totalItems,
  pageSize
}) => {
  if (totalPages <= 1) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="pagination">
      <button
        className="btn btn-secondary btn-sm"
        onClick={() => onPageChange(1)}
        disabled={currentPage === 1}
      >
        ««
      </button>
      
      <button
        className="btn btn-secondary btn-sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        «
      </button>

      <span className="pagination-info">
        {start}-{end} de {totalItems} | Página {currentPage} de {totalPages}
      </span>
      
      <button
        className="btn btn-secondary btn-sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        »
      </button>
      
      <button
        className="btn btn-secondary btn-sm"
        onClick={() => onPageChange(totalPages)}
        disabled={currentPage === totalPages}
      >
        »»
      </button>
    </div>
  );
};

export default Pagination;
