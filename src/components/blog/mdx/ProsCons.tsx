type ProsConsProps = {
  pros?: string[];
  cons?: string[];
};

export const ProsCons = (props: ProsConsProps) => {
  const pros = props.pros ?? [];
  const cons = props.cons ?? [];

  return (
    <div className="my-8 grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-gray-200 p-5">
        <h3 className="text-lg font-semibold text-gray-900">Pros</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-gray-700">
          {pros.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-gray-200 p-5">
        <h3 className="text-lg font-semibold text-gray-900">Cons</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-gray-700">
          {cons.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
