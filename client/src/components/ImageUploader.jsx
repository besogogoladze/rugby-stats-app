import React, { useEffect, useState } from "react";
import { PlusOutlined } from "@ant-design/icons";
import { App, Image, Upload } from "antd";

const getBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });

// Single-image picture-card uploader with click-to-preview.
// `onUpload(file)` performs the actual upload/staging and should resolve to
// `false` to reject the file (keeping the previous image shown), or any
// other value to accept it.
export default function ImageUploader({
  value,
  onUpload,
  onRemove,
  validate,
  accept,
  buttonText = "ატვირთვა",
}) {
  const { message } = App.useApp();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [fileList, setFileList] = useState(
    value ? [{ uid: "-1", name: "image", status: "done", url: value }] : [],
  );

  useEffect(() => {
    setFileList((current) => {
      // don't clobber a freshly picked/uploaded local preview with a stale prop
      if (current.length && current[0].uid !== "-1") return current;
      return value
        ? [{ uid: "-1", name: "image", status: "done", url: value }]
        : [];
    });
  }, [value]);

  const handlePreview = async (file) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setPreviewImage(file.url || file.preview);
    setPreviewOpen(true);
  };

  const handleRemove = () => {
    setFileList([]);
    onRemove?.();
  };

  const beforeUpload = async (file) => {
    const error = validate?.(file);
    if (error) {
      message.error(error);
      return Upload.LIST_IGNORE;
    }
    const accepted = await onUpload?.(file);
    if (accepted === false) {
      return Upload.LIST_IGNORE;
    }
    const preview = await getBase64(file);
    setFileList([{ uid: "local", name: file.name, status: "done", url: preview }]);
    return false; // the real upload already happened via onUpload
  };

  const uploadButton = (
    <button className="border-0 bg-transparent" type="button">
      <PlusOutlined />
      <div className="mt-2">{buttonText}</div>
    </button>
  );

  return (
    <>
      <Upload
        listType="picture-card"
        accept={accept}
        fileList={fileList}
        onPreview={handlePreview}
        onRemove={handleRemove}
        beforeUpload={beforeUpload}
      >
        {fileList.length >= 1 ? null : uploadButton}
      </Upload>
      {previewImage && (
        <Image
          rootClassName="hidden"
          preview={{
            open: previewOpen,
            onOpenChange: (visible) => setPreviewOpen(visible),
            afterOpenChange: (visible) => !visible && setPreviewImage(""),
          }}
          src={previewImage}
        />
      )}
    </>
  );
}
