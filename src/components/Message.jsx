import React, { memo } from 'react';

const Message = ({ message }) => {
  if (!message.text) return null;

  return (
    <div
      className={`p-4 text-sm rounded shadow min-w-[260px] absolute top-4 right-4 w-fit ${
        message.type === 'error'
          ? 'bg-red-100 text-red-700'
          : message.type === 'success'
          ? 'bg-green-100 text-green-700'
          : 'bg-blue-100 text-blue-700'
      }`}
    >
      {message.text}
    </div>
  );
};

export default memo(Message);