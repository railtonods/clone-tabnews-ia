const names = ["Railton", "Ariadny", "Astrid", "Magrelo", "Lorin"];

export default function Home() {
  return (
    <ul>
      {names.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}
