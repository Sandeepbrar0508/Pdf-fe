//  {/* Recent files modal */}
//  <div open={isRecentOpen} onClose={() => setIsRecentOpen(false)}>
//  <div className="bg-white rounded-md shadow-xl w-[90vw] max-w-3xl">
//    <div className="flex items-center justify-between px-6 py-4 border-b">
//      <h3 className="text-lg font-medium">Recent files</h3>
//      <button className="text-gray-500 hover:text-gray-700" onClick={() => setIsRecentOpen(false)} aria-label="Close">✕</button>
//    </div>
//    <div className="px-6 pt-4 pb-6">
//      <div className="border rounded-md overflow-hidden">
//        <div className="grid grid-cols-[1fr_auto_auto] items-center px-4 py-2 bg-gray-50 text-sm text-gray-600">
//          <span>File</span>
//          <span className="px-4">Task</span>
//          <span className="px-4">Actions</span>
//        </div>
//        <div className="divide-y">
//          {recentFiles.length === 0 && (
//            <div className="px-4 py-6 text-sm text-gray-500">No recent files</div>
//          )}
//          {recentFiles.map((f) => (
//            <div key={f.id} className="grid grid-cols-[1fr_auto_auto] items-center px-4 py-3">
//              <div className="flex items-center gap-3">
//                <input type="radio" name="recentFile" className="accent-emerald-600" aria-label={`Select ${f.name}`}/>
//                <span className="text-sm text-gray-800">
//                  <span className="font-medium">{f.name}</span>
//                </span>
//              </div>
//              <div className="px-4 text-sm text-gray-700">Edit</div>
//              <div className="px-4 flex items-center gap-3">
//                <button className="p-1.5 rounded hover:bg-gray-100" title="Delete" onClick={() => {
//                  setRecentFiles(prev => {
//                    const next = prev.filter(x => x.id !== f.id)
//                    if (typeof window !== 'undefined') localStorage.setItem('recentPdfFiles', JSON.stringify(next))
//                    return next
//                  })
//                }}>
//                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
//                </button>
//                <button className="p-1.5 rounded hover:bg-gray-100" title="Download" disabled>
//                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v10m0 0l-3.5-3.5M12 13l3.5-3.5M5 17a2 2 0 002 2h10a2 2 0 002-2v-3"/></svg>
//                </button>
//              </div>
//            </div>
//          ))}
//        </div>
//      </div>
//      <p className="text-xs text-gray-500 mt-4">Automatically deleted after 2 hours.</p>
//      <div className="mt-4 flex justify-end">
//        <button className="px-4 py-2 border rounded-md text-sm hover:bg-gray-50" onClick={() => setIsRecentOpen(false)}>Close</button>
//      </div>
//    </div>
//  </div>
// </div>
import React from 'react'

const SelectFileModal = () => {
  return (
    <div>SelectFileModal</div>
  )
}

export default SelectFileModal