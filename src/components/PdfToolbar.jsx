export default function PdfToolbar({ setToolMode }) {
    return (
      <div className="flex gap-3 items-center bg-gray-100 p-2 rounded" >
        <button
          onClick={() => setToolMode("text")}
          className="bg-blue-600 text-white px-4 py-1 rounded"
        >
          Add Text
        </button>
      </div>
    );
  }
  