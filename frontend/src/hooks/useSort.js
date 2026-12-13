import { useState } from 'react';

// keeps the sorting state for a table
function useSort(defaultSortBy = 'name', defaultOrder = 'asc') {
  const [sort, setSort] = useState({ sortBy: defaultSortBy, order: defaultOrder });

  const handleSort = (sortBy, order) => {
    setSort({ sortBy, order });
  };

  return { sort, handleSort };
}

export default useSort;
