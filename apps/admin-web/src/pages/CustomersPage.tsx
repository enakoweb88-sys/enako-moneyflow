import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { staffRequest } from '@/staff'

interface DirectoryEntry {
  customerNumber: string
  displayName: string
  email: string
  status: string
  kycStatus: string
  kycTier: number
}

export const CustomersPage = () => {
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['customers', page, search],
    queryFn: ({ signal }) =>
      staffRequest<{ customers: DirectoryEntry[]; hasMore: boolean }>(
        '/api/v1/admin/customers?' + new URLSearchParams({ page: String(page), search }),
        signal
      ),
    retry: false,
  })

  return (
    <section className="space-y-5 text-sm text-slate-700">
      <h1 className="text-2xl font-semibold text-slate-900">Customers</h1>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          setSearch(String(new FormData(event.currentTarget).get('search')).trim())
          setPage(0)
        }}
      >
        <input
          name="search"
          type="search"
          maxLength={200}
          aria-label="Search customers"
          placeholder="Name, email or customer number"
          className="w-full max-w-md border rounded-lg p-2"
        />
        <button className="rounded-lg bg-slate-900 px-4 text-white">Search</button>
        <button type="button" onClick={() => void refetch()}>
          Refresh
        </button>
      </form>
      {isPending ? (
        <p>Loading customers…</p>
      ) : error ? (
        <p role="alert">{error.message}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50">
              <tr>
                {['Customer', 'Customer number', 'Account', 'KYC', 'Tier'].map((title) => (
                  <th className="p-4" key={title}>
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.customers.map((customer) => (
                <tr className="border-t" key={customer.customerNumber}>
                  <td className="p-4 font-medium">
                    {customer.displayName}
                    <div className="font-normal text-slate-500">{customer.email}</div>
                  </td>
                  <td className="p-4">{customer.customerNumber}</td>
                  <td className="p-4 capitalize">{customer.status}</td>
                  <td className="p-4 capitalize">{customer.kycStatus.replace(/_/g, ' ')}</td>
                  <td className="p-4">{customer.kycTier}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data.customers.length && <p className="p-6 text-center">No customers found.</p>}
        </div>
      )}
      <div className="flex gap-4">
        <button className="disabled:opacity-40" disabled={!page} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span>Page {page + 1}</span>
        <button
          className="disabled:opacity-40"
          disabled={!data?.hasMore}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </section>
  )
}
