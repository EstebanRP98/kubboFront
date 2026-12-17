export default function StoreIcon({ name, size = 28, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" className={className}
      aria-hidden="true" focusable="false">
      <use href={`/icon/phosphor/store.svg#${name}`} />
    </svg>
  );
}
