import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Filter from "./components/Filter/Filter";
import CompanyCard from "./components/CompanyCard/CompanyCard";
import Pagination from "./components/Pagination/Pagination";
import { fetchCompanies, setPerPage } from "./slices/companiesSlice";

function App() {
  const dispatch = useDispatch();
  const { filtered, page, perPage, status, error } = useSelector(
    (state) => state.companies
  );
  useEffect(() => {
    if (typeof window === "undefined") return;

    const calculatePerPage = () => {
      const width = window.innerWidth;
      if (width >= 1024) return 8;
      if (width >= 640) return 6;
      return 4;
    };

    const maybeUpdatePerPage = () => {
      const desired = calculatePerPage();
      if (desired !== perPage) {
        dispatch(setPerPage(desired));
      }
    };

    maybeUpdatePerPage();
    window.addEventListener("resize", maybeUpdatePerPage);
    return () => window.removeEventListener("resize", maybeUpdatePerPage);
  }, [dispatch, perPage]);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchCompanies());
    }
  }, [status, dispatch]);

  const start = (page - 1) * perPage;
  const paginated = filtered.slice(start, start + perPage);
  const isLoading = status === "loading" || status === "idle";
  const showPagination = status === "succeeded" && filtered.length > perPage;

  return (
    <>
      <div>
        <div className="bg-black h-64 sm:h-64 md:h-80 lg:h-96 
                  text-3xl sm:text-4xl md:text-5xl lg:text-6xl 
                  text-white flex items-center justify-center text-center px-4">
          Company
        </div>
      </div>

      <div className="container-fluid p-4 md:p-8">
        <Filter />

        {isLoading && (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            aria-live="polite"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-60 rounded-2xl border border-dashed border-emerald-200 animate-pulse bg-emerald-50"
              />
            ))}
          </div>
        )}

        {status === "failed" && (
          <div
            className="p-6 border border-red-200 bg-red-50 rounded-xl text-red-800 flex flex-col gap-3 max-w-xl"
            role="alert"
          >
            <p className="font-semibold">We couldn't load the companies.</p>
            <p className="text-sm">{error}</p>
            <button
              onClick={() => dispatch(fetchCompanies())}
              className="self-start px-4 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition"
            >
              Retry
            </button>
          </div>
        )}

        {status === "succeeded" && paginated.length === 0 && (
          <div className="flex flex-col items-center text-center gap-3 my-10 text-red-700">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-red-600">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-8 h-8"
                role="img"
                aria-label="No results"
              >
                <path
                  fillRule="evenodd"
                  d="M11.03 2.47a1.5 1.5 0 0 1 1.94 0l8.56 7.33a1.5 1.5 0 0 1 .52 1.15v9.3A1.75 1.75 0 0 1 20.3 22H3.7A1.75 1.75 0 0 1 2 20.25v-9.3a1.5 1.5 0 0 1 .52-1.15zM12 6.5a.75.75 0 0 0-.75.75V13a.75.75 0 0 0 1.5 0V7.25A.75.75 0 0 0 12 6.5m0 8.75a.875.875 0 1 0 0 1.75.875.875 0 0 0 0-1.75"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <p className="text-lg font-semibold">No companies match your filters.</p>
            <p className="text-sm max-w-md text-red-600">
              Try adjusting your search or filter options to see more results.
            </p>
          </div>
        )}

        {status === "succeeded" && paginated.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {paginated.map((c) => (
              <CompanyCard key={c.id} company={c} />
            ))}
          </div>
        )}

        {showPagination && <Pagination />}
      </div>
    </>
  );
}

export default App;
