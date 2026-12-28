/** `options` maps values to labels. */
export default function Select({ label, value, options, onChange, ...props }) {
  return (
    <label className="flex min-h-10 items-center gap-2 text-sm">
      <span className="text-text">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-10 cursor-pointer disabled:cursor-default rounded-md bg-bg font-medium text-accent"
        {...props}
      >
        {Object.entries(options).map(([key, name]) => (
          <option key={key} value={key} className="text-text">
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
