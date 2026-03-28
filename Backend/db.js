const mongoose = require("mongoose");

const uri =
  "mongodb+srv://PlumerX:db190204130810@plumer10.bn1lhma.mongodb.net/?retryWrites=true&w=majority&appName=Plumer10";

mongoose
  .connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => console.log("✅ Kết nối MongoDB Atlas thành công!"))
  .catch((err) => console.error("❌ Kết nối thất bại:", err));

module.exports = mongoose;
