import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const STORAGE_KEY = "companyFinder:filters";
const defaultFilters = {
  search: "",
  location: "All",
  industry: "All",
  empNo: "Any",
  sort: "name-asc",
  page: 1,
  perPage: 8,
};

const loadPersistedFilters = () => {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return Object.keys(defaultFilters).reduce((acc, key) => {
      if (parsed[key] !== undefined && parsed[key] !== null) {
        acc[key] = parsed[key];
      }
      return acc;
    }, {});
  } catch {
    return {};
  }
};

const persistFilters = (state) => {
  if (typeof window === "undefined") return;
  try {
    const payload = {
      search: state.search,
      location: state.location,
      industry: state.industry,
      empNo: state.empNo,
      sort: state.sort,
      page: state.page,
      perPage: state.perPage,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
  }
};

const runFilters = (state) => {
  let result = [...state.data];

  if (state.search) {
    result = result.filter((c) =>
      c.name.toLowerCase().includes(state.search.toLowerCase())
    );
  }

  if (state.location !== "All") {
    result = result.filter((c) => c.location === state.location);
  }

  if (state.industry !== "All") {
    result = result.filter((c) => c.industry === state.industry);
  }

  if (state.empNo !== "Any") {
    if (state.empNo === "0-10") {
      result = result.filter((c) => c.employees <= 10);
    } else if (state.empNo === "11-50") {
      result = result.filter((c) => c.employees > 10 && c.employees <= 50);
    } else if (state.empNo === "51-100") {
      result = result.filter((c) => c.employees > 50 && c.employees <= 100);
    } else if (state.empNo === "101-200") {
      result = result.filter((c) => c.employees > 100 && c.employees <= 200);
    } else if (state.empNo === "201-1000") {
      result = result.filter((c) => c.employees > 200 && c.employees <= 1000);
    } else if (state.empNo === "1000+") {
      result = result.filter((c) => c.employees > 1000);
    }
  }

  if (state.sort === "name-asc") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  } else if (state.sort === "name-desc") {
    result.sort((a, b) => b.name.localeCompare(a.name));
  }

  state.filtered = result;

  const totalPages = Math.max(1, Math.ceil(result.length / state.perPage));
  if (state.page > totalPages) {
    state.page = totalPages;
  }
};

export const fetchCompanies = createAsyncThunk(
  "companies/fetchCompanies",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/companies.json");
      if (!response.ok) {
        return rejectWithValue("Unable to load companies right now.");
      }
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Unable to load companies right now.");
    }
  }
);

const companiesSlice = createSlice({
  name: "companies",
  initialState: {
    data: [],
    filtered: [],
    ...defaultFilters,
    ...loadPersistedFilters(),
    status: "idle",
    error: null,
  },
  reducers: {
    setSearch: (state, action) => {
      state.search = action.payload;
      state.page = 1;
      persistFilters(state);
    },
    setLocation: (state, action) => {
      state.location = action.payload;
      state.page = 1;
      persistFilters(state);
    },
    setIndustry: (state, action) => {
      state.industry = action.payload;
      state.page = 1;
      persistFilters(state);
    },
    setEmpNo: (state, action) => {
      state.empNo = action.payload;
      state.page = 1;
      persistFilters(state);
    },
    setSort: (state, action) => {
      state.sort = action.payload;
      state.page = 1;
      persistFilters(state);
    },
    setPerPage: (state, action) => {
      state.perPage = action.payload;
      state.page = 1;
      runFilters(state);
      persistFilters(state);
    },
    setPage: (state, action) => {
      state.page = action.payload;
      persistFilters(state);
    },
    applyFilters: (state) => {
      runFilters(state);
      persistFilters(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanies.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCompanies.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
        runFilters(state);
        persistFilters(state);
      })
      .addCase(fetchCompanies.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload ||
          action.error?.message ||
          "Something went wrong while loading companies.";
        state.data = [];
        state.filtered = [];
      });
  },
});

export const {
  setSearch,
  setLocation,
  setIndustry,
  setSort,
  setPerPage,
  setPage,
  applyFilters,
  setEmpNo,
} = companiesSlice.actions;

export default companiesSlice.reducer;
