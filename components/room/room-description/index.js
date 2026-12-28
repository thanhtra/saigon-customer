const Description = ({ room }) => {
  const note = room.rental?.note?.trim();

  return (
    <section className="room-summary-card room-description">
      {note && (
        <p style={{ whiteSpace: 'pre-line', marginBottom: 16 }}>{note}</p>
      )}
      <div dangerouslySetInnerHTML={{ __html: room.description }} />
    </section>
  );
};

export default Description;