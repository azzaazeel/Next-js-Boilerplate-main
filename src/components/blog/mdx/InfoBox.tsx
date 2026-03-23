import type { ReactNode } from 'react';

type InfoBoxProps = {
  title?: string;
  children: ReactNode;
};

export const InfoBox = (props: InfoBoxProps) => {
  return (
    <div className="my-6 rounded-2xl border border-gray-200 bg-gray-50 p-5">
      {props.title && (
        <div className="mb-2 font-semibold text-gray-900">
          {props.title}
        </div>
      )}
      <div className="text-sm leading-7 text-gray-700">
        {props.children}
      </div>
    </div>
  );
};
