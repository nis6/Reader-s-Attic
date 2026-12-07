import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { Button, Heading, Modal, Skeleton, Stack, Text } from "../design-system";
import { illustrations } from "../assets";
import { loadGoogleViewer } from "../lib/loadGoogleViewer";

const Canvas = styled.div`
  width: 100%;
  height: min(70vh, 44rem);
  border-radius: ${({ theme }) => theme.radius.md};
  overflow: hidden;
  background: ${({ theme }) => theme.color.text};
  display: ${({ $hidden }) => ($hidden ? "none" : "block")};
`;

/** Embedded Google Books preview, with loading and "not available" states. */
const PreviewModal = ({ book, onClose }) => {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!book) return undefined;
    let cancelled = false;
    setStatus("loading");
    loadGoogleViewer()
      .then((books) => {
        if (cancelled || !canvasRef.current) return;
        const viewer = new books.DefaultViewer(canvasRef.current);
        const id = book.isbn ? `ISBN:${book.isbn}` : book.id;
        viewer.load(
          id,
          () => !cancelled && setStatus("unavailable"),
          () => !cancelled && setStatus("ready"),
        );
      })
      .catch(() => !cancelled && setStatus("unavailable"));
    return () => {
      cancelled = true;
    };
  }, [book]);

  return (
    <Modal open={Boolean(book)} onClose={onClose} labelledBy="preview-title" closeLabel="Close preview">
      {book && (
        <Stack $gap={5}>
          <Stack $gap={2} $align="flex-start">
            <img src={illustrations.previewWordmark} alt="" style={{ width: "9rem" }} />
            <Heading as="h2" id="preview-title" $size="xl">
              {book.title}
            </Heading>
          </Stack>
          {status === "loading" && <Skeleton $h="min(70vh, 44rem)" $radius="md" />}
          {status === "unavailable" && (
            <Stack $align="center" $gap={4} style={{ textAlign: "center", padding: "3rem 1rem" }}>
              <img src={illustrations.ideaReader} alt="" style={{ width: "min(16rem, 60vw)" }} />
              <Text>Google doesn&apos;t have a readable preview for this edition.</Text>
              {book.infoLink && (
                <Button as="a" href={book.infoLink} target="_blank" rel="noreferrer">
                  Open on Google Books
                </Button>
              )}
            </Stack>
          )}
          <Canvas ref={canvasRef} $hidden={status !== "ready"} />
        </Stack>
      )}
    </Modal>
  );
};

export default PreviewModal;
