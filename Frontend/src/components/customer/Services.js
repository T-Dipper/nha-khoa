const services = [
  {
    id: 1,
    name: "Trồng răng Implant",
    desc: "Phục hồi răng mất với độ bền cao, thẩm mỹ tốt.",
    image: "/pic/dental-implant.png"
  },
  {
    id: 2,
    name: "Dán sứ Veneer",
    desc: "Cải thiện thẩm mỹ răng, nụ cười tự nhiên.",
    image: "/pic/dental-veneer.jpg"
  },
  {
    id: 3,
    name: "Niềng răng Invisalign",
    desc: "Nắn chỉnh răng với khay trong suốt, tiện lợi.",
    image: "/pic/invisalign-braces.jpg"
  },
  {
    id: 4,
    name: "Tẩy trắng răng",
    desc: "Làm sáng răng an toàn, hiệu quả nhanh.",
    image: "/pic/teeth-whitening-dental.jpg"
  },
  {
    id: 5,
    name: "Điều trị tủy",
    desc: "Giảm đau, bảo tồn răng thật tối đa.",
    image: "/pic/root-canal-treatment.png"
  },
  {
    id: 6,
    name: "Nhổ răng khôn",
    desc: "Tiểu phẫu nhẹ nhàng, hạn chế đau và sưng.",
    image: "/pic/wisdom-tooth-extraction.png"
  }
];

const Services = () => {
  return (
    <section className="services-section-page">
      <h2>Dịch Vụ Nổi Bật</h2>
      <div className="services-list-grid">
        {services.map((s) => (
          <article key={s.id} className="service-preview-card">
            <img src={s.image} alt={s.name} />
            <div className="service-preview-content">
              <h3>{s.name}</h3>
              <p>{s.desc}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Services;
