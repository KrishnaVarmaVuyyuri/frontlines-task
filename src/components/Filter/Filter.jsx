import React, { useMemo, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setSearch, setLocation, setIndustry, setSort, applyFilters, setEmpNo } from "../../slices/companiesSlice";

const Filter = () => {
  const dispatch = useDispatch();
  const { data, search, location, industry, sort, empNo, status } = useSelector(
    (state) => state.companies
  );

  const locations = useMemo(
    () => ["All", ...new Set(data.map((c) => c.location))],
    [data]
  );
  const industries = useMemo(
    () => ["All", ...new Set(data.map((c) => c.industry))],
    [data]
  );
  const empRanges = ["Any", "0-10", "11-50", "51-100", "101-200", "201-1000", "1000+"];

  const isLoadingData = status === "loading" || status === "idle";
  const isDisabled = isLoadingData || status === "failed";

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchInput !== search) {
        dispatch(setSearch(searchInput));
        dispatch(applyFilters());
      }
    }, 400);
    return () => clearTimeout(handler);
  }, [dispatch, searchInput, search]);

  const handleFilterChange = (fn, value) => {
    dispatch(fn(value));
    dispatch(applyFilters());
  };

  return (
    <div
      className="flex flex-col sm:flex-row sm:flex-wrap items-stretch gap-3 p-4 shadow-md rounded-lg bg-white mb-4"
      aria-busy={isLoadingData}
    >
      <input
        type="text"
        placeholder="Search by name.."
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        className="w-full sm:flex-1 md:w-auto px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        disabled={isDisabled}
      />

      <select
        value={location}
        onChange={(e) => handleFilterChange(setLocation, e.target.value)}
        className="w-full sm:flex-1 md:w-auto px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
        disabled={isDisabled}
      >
        {locations.map((loc) => (
          <option key={loc} value={loc}>
            {loc === "All" ? "All Locations" : loc}
          </option>
        ))}
      </select>

      <select
        value={industry}
        onChange={(e) => handleFilterChange(setIndustry, e.target.value)}
        className="w-full sm:flex-1 md:w-auto px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
        disabled={isDisabled}
      >
        {industries.map((ind) => (
          <option key={ind} value={ind}>
            {ind === "All" ? "All Industries" : ind}
          </option>
        ))}
      </select>

      <select
        value={empNo}
        onChange={(e) => handleFilterChange(setEmpNo, e.target.value)}
        className="w-full sm:flex-1 md:w-auto px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
        disabled={isDisabled}
      >
        {empRanges.map((range) => (
          <option key={range} value={range}>
            {range === "Any" ? "Any Size" : range}
          </option>
        ))}
      </select>

      <select
        value={sort}
        onChange={(e) => handleFilterChange(setSort, e.target.value)}
        className="w-full sm:flex-1 md:w-auto px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
        disabled={isDisabled}
      >
        <option value="name-asc">A → Z</option>
        <option value="name-desc">Z → A</option>
      </select>

      {isLoadingData && (
        <p className="text-sm text-slate-500 w-full">Loading filters…</p>
      )}

      {status === "failed" && (
        <p className="text-sm text-red-600 w-full">
          Filters unavailable until data loads.
        </p>
      )}
    </div>

  );
};

export default Filter;
